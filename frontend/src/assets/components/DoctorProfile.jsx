import React from "react";

const DoctorProfile = ({ doctors }) => {
  return (
    <article className="flex justify-center w-screen gap-10 flex-wrap">
      {doctors.map((doctor) => (
        <div
          key={doctor.id}
          className="w-72 h-96 max-w-sm bg-white rounded-lg shadow-lg p-4 flex flex-col items-center"
        >
          <img
            className="w-24 h-24 mb-3 rounded-full shadow-lg object-cover"
            src={doctor.image_link}
            alt="Doctor"
          />
          <h5 className="text-xl text-gray-900 font-semibold">
            {doctor.name}
          </h5>
          <span className="text-gray-600">{doctor.speciality}</span>

          <div className="flex mt-4 space-x-3">
            <a
              href={`tel:${doctor.mobile_no}`}
              className="w-24 h-10 py-2 text-sm font-semibold text-white bg-teal-500 hover:bg-teal-600 rounded-lg flex items-center justify-center"
            >
              Contact
            </a>
            <a
              href="#"
              className="w-24 h-10 py-2 text-sm font-semibold text-white bg-sky-500 hover:bg-sky-600 rounded-lg flex items-center justify-center"
            >
              View Profile
            </a>
          </div>

          <div className="mt-1 italic text-gray-500 text-sm font-medium">
            {doctor.experience} Years of Experience
          </div>

          <div className="px-1 mt-2 text-gray-700 pl-4 w-5/6">
            <h2 className="text-base font-semibold">Address:</h2>
            <p className="italic text-sm h-14 overflow-scroll">
              {doctor.work_address}
            </p>
          </div>
        </div>
      ))}
    </article>
  );
};

export default DoctorProfile;
