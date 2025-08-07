from django.db import connection
from django.shortcuts import render
from django.contrib.auth import get_user_model, login, logout
from rest_framework.authentication import SessionAuthentication
from rest_framework.views import APIView
from rest_framework.decorators import api_view, permission_classes
from rest_framework import permissions
from rest_framework.response import Response
from rest_framework.permissions import IsAuthenticated
from rest_framework import status
from .serializers import UserRegisterSerializer, UserLoginSerializer, UserSerializer, PatientSerializer, DoctorProfileSerializer
from rest_framework import permissions, status, generics
from .validations import custom_validation, validate_email, validate_password # Assuming validate_password is in validations.py
from .models import DoctorProfile, AppUser, PatientProfile # Assuming PatientProfile model exists and AppUser is your custom user model
from django.http import JsonResponse
from google.oauth2 import id_token
from google.auth.transport import requests as google_requests
from rest_framework.decorators import api_view
from django.conf import settings 

@api_view(["POST"])
@permission_classes([permissions.AllowAny])
def verify_google_token(request):
    token = request.data.get("credential")
    try:
        idinfo = id_token.verify_oauth2_token(
            token,
            google_requests.Request(),
            settings.GOOGLE_CLIENT_ID          # ← use env-based ID
        )
        return Response(
            {"valid": True, "email": idinfo["email"], "name": idinfo["name"]}
        )
    except ValueError as e:
        return Response({"valid": False, "error": str(e)}, status=400)


# Get the custom user model
User = get_user_model()

class UserRegister(APIView):
    permission_classes = (permissions.AllowAny,)

    def post(self, request):
        clean_data = custom_validation(request.data)
        serializer = UserRegisterSerializer(data=clean_data)
        if serializer.is_valid(raise_exception=True):
            user = serializer.create(clean_data)
            if user:
                return Response(serializer.data, status=status.HTTP_201_CREATED) # Changed to 201 Created for successful creation
        return Response(status=status.HTTP_400_BAD_REQUEST)

class UserLogin(APIView):
    permission_classes = (permissions.AllowAny,)
    authentication_classes = (SessionAuthentication,)

    def post(self, request):
        data = request.data
        # Ensure validation functions are correctly defined and imported
        assert validate_email(data)
        assert validate_password(data)
        serializer = UserLoginSerializer(data=data)
        if serializer.is_valid(raise_exception=True):
            user = serializer.check_user(data)
            login(request, user)
            return Response(serializer.data, status=status.HTTP_200_OK) # Changed to 200 OK for successful login

class UserLogout(APIView):
    permission_classes = (permissions.AllowAny,)
    authentication_classes = () # SessionAuthentication is not needed for logout, it's a POST request

    def post(self, request):
        logout(request)
        return Response(status=status.HTTP_200_OK)

class UserView(APIView):
    # Allow anyone to hit /user; we'll return user or null ourselves
    permission_classes = (permissions.AllowAny,)
    authentication_classes = (SessionAuthentication,)

    def get(self, request):
        user = request.user
        if user and user.is_authenticated:
            return Response(
                {"user": {"username": user.username, "email": user.email}},
                status=status.HTTP_200_OK,
            )
        # unauthenticated — please front-end treat as “no user”
        return Response({"user": None}, status=status.HTTP_200_OK)

def check_email(request):
    email = request.GET.get('email')
    if email:
        email_exists = AppUser.objects.filter(email=email).exists()
        response_data = {'email_exists': email_exists}
        return JsonResponse(response_data)
    else:
        response_data = {'error': 'Email parameter is missing'}
        return JsonResponse(response_data, status=400)

class PatientProfile(APIView):
    permission_classes = (permissions.IsAuthenticated,)
    authentication_classes = (SessionAuthentication,)

    def get(self, request):
        # Assuming there's a OneToOneField from AppUser to PatientProfile named 'patient_profile'
        # Or you might need to adjust based on your AppUser and PatientProfile relationship
        try:
            profile = request.user.patient_profile # Assuming 'patient_profile' is the related_name or attribute
        except PatientProfile.DoesNotExist:
            return Response({'error': 'User does not have a patient profile.'}, status=status.HTTP_404_NOT_FOUND)

        serializer = PatientSerializer(profile)
        return Response(serializer.data, status=status.HTTP_200_OK)

    def put(self, request):
        try:
            profile = request.user.patient_profile
        except PatientProfile.DoesNotExist:
            return Response({'error': 'User does not have a patient profile.'}, status=status.HTTP_404_NOT_FOUND)

        serializer = PatientSerializer(
            profile, data=request.data, partial=True
        )
        if serializer.is_valid():
            serializer.save()
            return Response(serializer.data, status=status.HTTP_200_OK)
        return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)

class DoctorProfileListAPIView(generics.ListAPIView):
    serializer_class = DoctorProfileSerializer

    def get_queryset(self):
        speciality = self.kwargs.get('sp', '')
        if speciality == 'All':
            queryset = DoctorProfile.objects.all()
        else:
            # Using __icontains for case-insensitive partial match, or exact match if preferred
            queryset = DoctorProfile.objects.filter(speciality__icontains=speciality)
        queryset = queryset.order_by('?')[:12] # Order randomly and take 12
        return queryset

def insert_data(request):
    """
    Inserts sample doctor data into the DoctorProfile table.
    This view should typically only be accessible for development/testing purposes.
    """
    query = """
    INSERT INTO "Accounts_doctorprofile" (name, speciality, gender, experience, address, contact_number, email, bio)
    VALUES (%s, %s, %s, %s, %s, %s, %s, %s);
    """
    values = [
        # Family Medicine
        ('Dr. John Smith', 'Family Medicine', 'male', 15, '123 Main St, Anytown', '555-1234', 'john.smith@example.com', 'Experienced family physician providing comprehensive care.'),
        ('Dr. Emma Thompson', 'Family Medicine', 'female', 12, '456 Elm St, Anytown', '555-5678', 'emma.thompson@example.com', 'Dedicated to promoting health and wellness for all ages.'),
        ('Dr. David Wilson', 'Family Medicine', 'male', 10, '789 Oak Ave, Anytown', '555-9012', 'david.wilson@example.com', 'Focuses on preventive care and chronic disease management.'),
        ('Dr. Lily Rodriguez', 'Family Medicine', 'female', 8, '321 Maple Rd, Anytown', '555-3456', 'lily.rodriguez@example.com', 'Passionate about building long-term relationships with patients.'),
        # Internal Medicine
        ('Dr. Emily Johnson', 'Internal Medicine', 'female', 20, '123 Pine St, Anytown', '555-7890', 'emily.johnson@example.com', 'Specializes in the diagnosis and treatment of adult diseases.'),
        ('Dr. Benjamin Davis', 'Internal Medicine', 'male', 18, '456 Birch Ave, Anytown', '555-2345', 'benjamin.davis@example.com', 'Committed to providing high-quality, patient-centered care.'),
        ('Dr. Sophia Thompson', 'Internal Medicine', 'female', 22, '789 Cedar Ln, Anytown', '555-6789', 'sophia.thompson@example.com', 'Expert in complex medical conditions and internal organ systems.'),
        ('Dr. Daniel Wilson', 'Internal Medicine', 'male', 16, '321 Spruce Dr, Anytown', '555-0123', 'daniel.wilson@example.com', 'Offers comprehensive care for various internal medicine issues.'),
        # Pediatrician
        ('Dr. Michael Johnson', 'Pediatrician', 'male', 18, '123 Willow St, Anytown', '555-4567', 'michael.johnson@example.com', 'Dedicated to the health and well-being of children.'),
        ('Dr. Abigail Smith', 'Pediatrician', 'female', 15, '456 Ash Ave, Anytown', '555-8901', 'abigail.smith@example.com', 'Provides compassionate and expert care for infants, children, and adolescents.'),
        ('Dr. Ethan Davis', 'Pediatrician', 'male', 10, '789 Elmwood Dr, Anytown', '555-2345', 'ethan.davis@example.com', 'Focuses on developmental milestones and childhood illnesses.'),
        ('Dr. Isabella Wilson', 'Pediatrician', 'female', 12, '321 Poplar Ln, Anytown', '555-6789', 'isabella.wilson@example.com', 'Committed to creating a comfortable environment for young patients.'),
        # Obstetricians/Gynecologist (OBGYNs)
        ('Dr. Olivia Davis', 'Gynecologist', 'female', 25, '123 Cherry St, Anytown', '555-9012', 'olivia.davis@example.com', 'Specializes in women\'s reproductive health and childbirth.'),
        ('Dr. Liam Johnson', 'Gynecologist', 'male', 22, '456 Orange Ave, Anytown', '555-3456', 'liam.johnson@example.com', 'Provides comprehensive gynecological care and obstetric services.'),
        ('Dr. Ava Brown', 'Gynecologist', 'female', 20, '789 Apple Ln, Anytown', '555-7890', 'ava.brown@example.com', 'Dedicated to supporting women through all stages of life.'),
        ('Dr. Noah Thompson', 'Gynecologist', 'male', 18, '321 Grapefruit Dr, Anytown', '555-1234', 'noah.thompson@example.com', 'Expert in fertility, pregnancy, and gynecological surgeries.'),
        # Cardiologist
        ('Dr. Benjamin Smith', 'Cardiologist', 'male', 22, '123 Peach St, Anytown', '555-5678', 'benjamin.smith@example.com', 'Specializes in heart and vascular system disorders.'),
        ('Dr. Charlotte Johnson', 'Cardiologist', 'female', 20, '456 Plum Ave, Anytown', '555-9012', 'charlotte.johnson@example.com', 'Committed to preventing and treating cardiovascular diseases.'),
        ('Dr. Samuel Brown', 'Cardiologist', 'male', 18, '789 Lemon Ln, Anytown', '555-3456', 'samuel.brown@example.com', 'Offers advanced cardiac diagnostic and treatment options.'),
        ('Dr. Grace Thompson', 'Cardiologist', 'female', 16, '321 Lime Dr, Anytown', '555-7890', 'grace.thompson@example.com', 'Dedicated to improving heart health and patient outcomes.'),
        # Oncologist
        ('Dr. William Wilson', 'Oncologist', 'male', 30, '123 Kiwi St, Anytown', '555-1234', 'william.wilson@example.com', 'Specializes in the diagnosis and treatment of cancer.'),
        ('Dr. Sophia Johnson', 'Oncologist', 'female', 28, '456 Mango Ave, Anytown', '555-5678', 'sophia.johnson@example.com', 'Provides compassionate and comprehensive cancer care.'),
        ('Dr. Alexander Brown', 'Oncologist', 'male', 25, '789 Pear Ln, Anytown', '555-9012', 'alexander.brown@example.com', 'Expert in various cancer therapies, including chemotherapy and radiation.'),
        ('Dr. Mia Thompson', 'Oncologist', 'female', 22, '321 Fig Dr, Anytown', '555-3456', 'mia.thompson@example.com', 'Focused on personalized treatment plans and patient support.'),
        # Gastroenterologist
        ('Dr. Olivia Smith', 'Gastroenterologist', 'female', 25, '123 Date St, Anytown', '555-7890', 'olivia.smith@example.com', 'Specializes in digestive system disorders.'),
        ('Dr. Liam Johnson', 'Gastroenterologist', 'male', 22, '456 Berry Ave, Anytown', '555-1234', 'liam.johnson@example.com', 'Diagnoses and treats conditions affecting the stomach, intestines, and liver.'),
        ('Dr. Ava Brown', 'Gastroenterologist', 'female', 20, '789 Melon Ln, Anytown', '555-5678', 'ava.brown@example.com', 'Provides comprehensive care for digestive health issues.'),
        ('Dr. Noah Thompson', 'Gastroenterologist', 'male', 18, '321 Olive Dr, Anytown', '555-9012', 'noah.thompson@example.com', 'Committed to helping patients manage and overcome gastrointestinal problems.'),
        # Pulmonologist
        ('Dr. Benjamin Wilson', 'Pulmonologist', 'male', 20, '123 Palm St, Anytown', '555-3456', 'benjamin.wilson@example.com', 'Specializes in lung and respiratory system diseases.'),
        ('Dr. Charlotte Johnson', 'Pulmonologist', 'female', 18, '456 Fir Ave, Anytown', '555-7890', 'charlotte.johnson@example.com', 'Provides expert care for asthma, COPD, and other lung conditions.'),
        ('Dr. Samuel Brown', 'Pulmonologist', 'male', 16, '789 Hemlock Ln, Anytown', '555-1234', 'samuel.brown@example.com', 'Offers advanced diagnostics and treatment for respiratory issues.'),
        ('Dr. Grace Thompson', 'Pulmonologist', 'female', 14, '321 Cypress Dr, Anytown', '555-5678', 'grace.thompson@example.com', 'Dedicated to improving breathing and overall lung health.'),
        # Infectious Disease
        ('Dr. William Smith', 'Infectious Disease', 'male', 18, '123 Redwood St, Anytown', '555-9012', 'william.smith@example.com', 'Specializes in preventing, diagnosing, and treating infectious diseases.'),
        ('Dr. Sophia Johnson', 'Infectious Disease', 'female', 16, '456 Sequoia Ave, Anytown', '555-3456', 'sophia.johnson@example.com', 'Expert in managing complex infections and tropical diseases.'),
        ('Dr. Alexander Brown', 'Infectious Disease', 'male', 14, '789 Ebony Ln, Anytown', '555-7890', 'alexander.brown@example.com', 'Provides comprehensive care for bacterial, viral, and fungal infections.'),
        ('Dr. Mia Thompson', 'Infectious Disease', 'female', 12, '321 Teak Dr, Anytown', '555-1234', 'mia.thompson@example.com', 'Committed to public health and preventing the spread of diseases.'),
        # Nephrologist
        ('Dr. Olivia Smith', 'Nephrologist', 'female', 25, '123 Willow Tree Ln, Anytown', '555-5678', 'olivia.smith@example.com', 'Specializes in kidney diseases and kidney function.'),
        ('Dr. Liam Johnson', 'Nephrologist', 'male', 22, '456 Maple Tree Ave, Anytown', '555-9012', 'liam.johnson@example.com', 'Provides care for kidney failure, dialysis, and kidney transplants.'),
        ('Dr. Ava Brown', 'Nephrologist', 'female', 20, '789 Oak Tree Dr, Anytown', '555-3456', 'ava.brown@example.com', 'Offers comprehensive management of kidney-related conditions.'),
        ('Dr. Noah Thompson', 'Nephrologist', 'male', 18, '321 Pine Tree Rd, Anytown', '555-7890', 'noah.thompson@example.com', 'Dedicated to preserving kidney health and improving patient quality of life.'),
        # Endocrinologist
        ('Dr. Benjamin Wilson', 'Endocrinologist', 'male', 20, '123 Juniper Ln, Anytown', '555-1234', 'benjamin.wilson@example.com', 'Specializes in hormone imbalances and endocrine gland disorders.'),
        ('Dr. Charlotte Johnson', 'Endocrinologist', 'female', 18, '456 Cedarwood Ave, Anytown', '555-5678', 'charlotte.johnson@example.com', 'Treats diabetes, thyroid disorders, and other hormonal issues.'),
        ('Dr. Samuel Brown', 'Endocrinologist', 'male', 16, '789 Cypress Point, Anytown', '555-9012', 'samuel.brown@example.com', 'Provides expert care for metabolic and endocrine conditions.'),
        ('Dr. Grace Thompson', 'Endocrinologist', 'female', 14, '321 Redwood Blvd, Anytown', '555-3456', 'grace.thompson@example.com', 'Committed to optimizing hormonal health and well-being.'),
        # Ophthalmologist
        ('Dr. William Smith', 'Ophthalmologist', 'male', 18, '123 Cherry Blossom Ln, Anytown', '555-7890', 'william.smith@example.com', 'Specializes in eye and vision care.'),
        ('Dr. Sophia Johnson', 'Ophthalmologist', 'female', 16, '456 Rosewood Ave, Anytown', '555-1234', 'sophia.johnson@example.com', 'Provides medical and surgical treatment for eye diseases.'),
        ('Dr. Alexander Brown', 'Ophthalmologist', 'male', 14, '789 Magnolia Dr, Anytown', '555-5678', 'alexander.brown@example.com', 'Offers comprehensive eye exams, cataract surgery, and glaucoma management.'),
        ('Dr. Mia Thompson', 'Ophthalmologist', 'female', 12, '321 Lavender Rd, Anytown', '555-9012', 'mia.thompson@example.com', 'Dedicated to preserving and improving vision.'),
        # Otolaryngologist
        ('Dr. Olivia Smith', 'Otolaryngologist', 'female', 25, '123 Orchid Ln, Anytown', '555-3456', 'olivia.smith@example.com', 'Specializes in ear, nose, and throat (ENT) conditions.'),
        ('Dr. Liam Johnson', 'Otolaryngologist', 'male', 22, '456 Sunflower Ave, Anytown', '555-7890', 'liam.johnson@example.com', 'Treats issues related to hearing, balance, voice, and sinuses.'),
        ('Dr. Ava Brown', 'Otolaryngologist', 'female', 20, '789 Daisy Dr, Anytown', '555-1234', 'ava.brown@example.com', 'Provides medical and surgical solutions for ENT disorders.'),
        ('Dr. Noah Thompson', 'Otolaryngologist', 'male', 18, '321 Tulip Rd, Anytown', '555-5678', 'noah.thompson@example.com', 'Committed to helping patients with head and neck health.'),
        # Dermatologist
        ('Dr. Benjamin Wilson', 'Dermatologist', 'male', 20, '123 Daffodil Ln, Anytown', '555-9012', 'benjamin.wilson@example.com', 'Specializes in skin, hair, and nail conditions.'),
        ('Dr. Charlotte Johnson', 'Dermatologist', 'female', 18, '456 Violet Ave, Anytown', '555-3456', 'charlotte.johnson@example.com', 'Treats acne, eczema, psoriasis, and skin cancer.'),
        ('Dr. Samuel Brown', 'Dermatologist', 'male', 16, '789 Lilac Dr, Anytown', '555-7890', 'samuel.brown@example.com', 'Offers cosmetic dermatology and dermatological surgery.'),
        ('Dr. Grace Thompson', 'Dermatologist', 'female', 14, '321 Iris Rd, Anytown', '555-1234', 'grace.thompson@example.com', 'Dedicated to promoting healthy and clear skin.'),
        # Psychiatrist
        ('Dr. William Smith', 'Psychiatrist', 'male', 18, '123 Crocus Ln, Anytown', '555-5678', 'william.smith@example.com', 'Specializes in mental health and psychiatric disorders.'),
        ('Dr. Sophia Johnson', 'Psychiatrist', 'female', 16, '456 Poppy Ave, Anytown', '555-9012', 'sophia.johnson@example.com', 'Provides diagnosis and treatment for conditions like depression and anxiety.'),
        ('Dr. Alexander Brown', 'Psychiatrist', 'male', 14, '789 Peony Dr, Anytown', '555-3456', 'alexander.brown@example.com', 'Offers psychotherapy and medication management for mental well-being.'),
        ('Dr. Mia Thompson', 'Psychiatrist', 'female', 12, '321 Zinnia Rd, Anytown', '555-7890', 'mia.thompson@example.com', 'Committed to supporting patients through their mental health journeys.'),
        # Neurologist
        ('Dr. Olivia Smith', 'Neurologist', 'female', 25, '123 Sunflower Field, Anytown', '555-1234', 'olivia.smith@example.com', 'Specializes in disorders of the nervous system.'),
        ('Dr. Liam Johnson', 'Neurologist', 'male', 22, '456 Tulip Garden, Anytown', '555-5678', 'liam.johnson@example.com', 'Treats conditions affecting the brain, spinal cord, and nerves.'),
        ('Dr. Ava Brown', 'Neurologist', 'female', 20, '789 Rose Garden, Anytown', '555-9012', 'ava.brown@example.com', 'Provides care for epilepsy, Parkinson\'s, stroke, and migraines.'),
        ('Dr. Noah Thompson', 'Neurologist', 'male', 18, '321 Lily Pond, Anytown', '555-3456', 'noah.thompson@example.com', 'Dedicated to improving neurological function and quality of life.'),
        # Radiologist
        ('Dr. Benjamin Wilson', 'Radiologist', 'male', 20, '123 Orchid Meadow, Anytown', '555-7890', 'benjamin.wilson@example.com', 'Specializes in medical imaging to diagnose diseases.'),
        ('Dr. Charlotte Johnson', 'Radiologist', 'female', 18, '456 Daisy Patch, Anytown', '555-1234', 'charlotte.johnson@example.com', 'Interprets X-rays, CT scans, MRIs, and ultrasounds.'),
        ('Dr. Samuel Brown', 'Radiologist', 'male', 16, '789 Iris Bed, Anytown', '555-5678', 'samuel.brown@example.com', 'Provides crucial diagnostic information for various medical conditions.'),
        ('Dr. Grace Thompson', 'Radiologist', 'female', 14, '321 Violet Bloom, Anytown', '555-9012', 'grace.thompson@example.com', 'Plays a vital role in accurate disease detection.'),
        # Anesthesiologist
        ('Dr. William Smith', 'Anesthesiologist', 'male', 18, '123 Poppy Field, Anytown', '555-3456', 'william.smith@example.com', 'Specializes in pain management and anesthesia for surgery.'),
        ('Dr. Sophia Johnson', 'Anesthesiologist', 'female', 16, '456 Zinnia Garden, Anytown', '555-7890', 'sophia.johnson@example.com', 'Ensures patient comfort and safety during medical procedures.'),
        ('Dr. Alexander Brown', 'Anesthesiologist', 'male', 14, '789 Marigold Lane, Anytown', '555-1234', 'alexander.brown@example.com', 'Monitors vital signs and administers appropriate anesthesia.'),
        ('Dr. Mia Thompson', 'Anesthesiologist', 'female', 12, '321 Snapdragon Path, Anytown', '555-5678', 'mia.thompson@example.com', 'Dedicated to patient well-being before, during, and after surgery.'),
        # Surgeon
        ('Dr. Olivia Smith', 'Surgeon', 'female', 25, '123手术室, 医城', '555-9012', 'olivia.smith@example.com', 'Performs surgical procedures to treat diseases, injuries, and deformities.'),
        ('Dr. Liam Johnson', 'Surgeon', 'male', 22, '456手术台, 医城', '555-3456', 'liam.johnson@example.com', 'Specializes in various surgical fields, including general, orthopedic, and cardiac.'),
        ('Dr. Ava Brown', 'Surgeon', 'female', 20, '789手术刀, 医城', '555-7890', 'ava.brown@example.com', 'Provides expert surgical care with a focus on patient recovery.'),
        ('Dr. Noah Thompson', 'Surgeon', 'male', 18, '321手术缝合线, 医城', '555-1234', 'noah.thompson@example.com', 'Committed to achieving the best possible surgical outcomes for patients.'),
        # Physician Executive
        ('Dr. Benjamin Wilson', 'Physician Executive', 'male', 20, '123 管理办公室, 医城', '555-5678', 'benjamin.wilson@example.com', 'Leads healthcare organizations and influences health policy.'),
        ('Dr. Charlotte Johnson', 'Physician Executive', 'female', 18, '456 策略会议室, 医城', '555-9012', 'charlotte.johnson@example.com', 'Combines clinical expertise with strong leadership and management skills.'),
        ('Dr. Samuel Brown', 'Physician Executive', 'male', 16, '789 规划中心, 医城', '555-3456', 'samuel.brown@example.com', 'Drives innovation and efficiency in healthcare delivery.'),
        ('Dr. Grace Thompson', 'Physician Executive', 'female', 14, '321 领导力学院, 医城', '555-7890', 'grace.thompson@example.com', 'Shapes the future of healthcare through strategic planning and oversight.'),
    ]
    # Connect to the database and execute the query
    with connection.cursor() as cursor:
        cursor.executemany(query, values)
    return render(request, 'index.html') # Assuming an index.html template exists

def check_admin(request):
    email = request.GET.get('email')
    if email:
        try:
            user = AppUser.objects.get(email=email) # Retrieve the AppUser instance
            is_superuser = user.is_superuser # Access the is_superuser attribute
            response_data = {'email_exists': True, 'is_superuser': is_superuser}
            return JsonResponse(response_data)
        except AppUser.DoesNotExist:
            response_data = {'email_exists': False, 'is_superuser': False} # Email doesn't exist, so not a superuser
            return JsonResponse(response_data)
    else:
        response_data = {'error': 'Email parameter is missing'}
        return JsonResponse(response_data, status=400)