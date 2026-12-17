
export default function AppLoader() {
  const bars = [
    { file: "bar-1.png", left: "17.37%", width: "7.82%", height: "11.97%", delay: "0s" },
    { file: "bar-2.png", left: "28.82%", width: "7.82%", height: "19.12%", delay: "0.12s" },
    { file: "bar-3.png", left: "39.89%", width: "8.02%", height: "34.24%", delay: "0.24s" },
    { file: "bar-4.png", left: "51.53%", width: "8.02%", height: "40.97%", delay: "0.36s" },
    { file: "bar-5.png", left: "63.36%", width: "7.82%", height: "27.52%", delay: "0.48s" },
  ];

  return (
    <div
      className="
        min-h-screen w-full flex items-center justify-center px-4
          bg-linear-to-br
          from-[#A5D1E1] via-[#1c707b] to-[#0D5C75]
          dark:from-[#0B1F2A] dark:via-[#0F3A47] dark:to-[#021A22]
      "
    >
      <div className="flex flex-col items-center">

        {/* Floating Circular Loader */}
        <div className="loader-bounce relative flex items-center justify-center
          w-15 h-15 sm:w-20 sm:h-20 rounded-full
          shadow-[0_12px_35px_rgba(0,0,0,0.22)]
          ring-1 ring-[#33687bbf] dark:ring-[#0b425285]"
        >
          {/* Animated EduTrack Logo */}
          <div className="relative w-10 sm:w-15 aspect-524/476">

            {/* Stationary Graduation Cap */}
            <img
              src="/edutrack-loader/cap.png"
              alt=""
              className="absolute top-0 left-0 w-full h-auto z-20"
            />

            {/* Animated Chart Bars */}
            {bars.map((bar, index) => (
              <img
                key={bar.file}
                src={`/edutrack-loader/${bar.file}`}
                alt=""
                className={`absolute bottom-0 bar-animation bar-${index + 1}`}
                style={{
                  left: bar.left,
                  width: bar.width,
                  height: bar.height,
                  animationDelay: bar.delay,
                }}
              />
            ))}

            {/* Stationary Chart Baseline */}
            <img
              src="/edutrack-loader/baseline.png"
              alt=""
              className="absolute bottom-0 left-[2.67%] w-[96.37%] h-auto z-10"
            />
          </div>
        </div>
      </div>

      <style>{`
        .loader-bounce {
          animation: loaderBounce 1.2s ease-in-out infinite;
          will-change: transform;
        }

        @keyframes loaderBounce {
          0%, 100% {
            transform: translateY(0);
          }
          50% {
            transform: translateY(-13px);
          }
        }

        .bar-animation {
          object-fit: fill;
          transform-origin: bottom center;
          animation: chartMovement 1.1s ease-in-out infinite alternate;
          will-change: transform;
        }

        @keyframes chartMovement {
          0% {
            transform: scaleY(0.55);
          }
          50% {
            transform: scaleY(1.05);
          }
          100% {
            transform: scaleY(0.7);
          }
        }

        @media (prefers-reduced-motion: reduce) {
          .loader-bounce,
          .bar-animation {
            animation: none;
          }
        }
      `}</style>
    </div>
  );
}
