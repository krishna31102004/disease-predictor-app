import React from "react";

const SkeletonLoader = () => {
  const renderCard = () => (
    <div
      role="status"
      className="space-y-8 animate-pulse items-center flex flex-col justify-center"
    >
      <div className="flex items-center justify-center w-20 h-20 rounded-full bg-gray-300">
        <svg
          className="w-12 h-12 text-gray-200"
          xmlns="http://www.w3.org/2000/svg"
          aria-hidden="true"
          fill="currentColor"
          viewBox="0 0 640 512"
        >
          <path d="M480 80C480 35.82 515.8 0 560 0C604.2 0 640..." />
        </svg>
      </div>
      <div className="w-full h-90 flex flex-col items-center">
        <div className="h-6 bg-gray-200 rounded-full w-48 mb-4"></div>
        <div className="flex w-full mb-2.5 justify-around">
          <div className="h-10 bg-gray-200 rounded-full w-1/2 mr-2"></div>
          <div className="h-10 bg-gray-200 rounded-full w-1/2"></div>
        </div>
        <div className="h-2.5 w-full bg-gray-200 rounded-full mb-2.5"></div>
        <div className="h-2.5 w-full bg-gray-200 rounded-full mb-2.5"></div>
        <div className="h-2.5 w-full bg-gray-200 rounded-full mb-2.5"></div>
        <div className="h-2.5 bg-gray-200 rounded-full max-w-[360px] mb-2.5"></div>
      </div>
      <span className="sr-only">Loading...</span>
    </div>
  );

  return (
    <article className="flex flex-wrap gap-10 w-screen justify-center">
      {Array(6)
        .fill(0)
        .map((_, index) => (
          <React.Fragment key={index}>{renderCard()}</React.Fragment>
        ))}
    </article>
  );
};

export default SkeletonLoader;
