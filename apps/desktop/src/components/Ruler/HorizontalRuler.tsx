import React from 'react';

interface HorizontalRulerProps {
  pageWidth: number; // e.g. 794px for A4
  marginLeft: number; // e.g. 96px
  marginRight: number; // e.g. 96px
  zoom: number; // 100%
}

export const HorizontalRuler: React.FC<HorizontalRulerProps> = ({
  pageWidth,
  marginLeft,
  marginRight,
  zoom,
}) => {
  // 1 inch = 96px on screen standard.
  // Standard A4 is ~8.27 inches (794px)
  const inches = Math.floor(pageWidth / 96);

  return (
    <div className="app-ruler h-6 bg-[#f3f2f1] border-b border-[#d1d1d1] flex items-center justify-center select-none overflow-hidden relative">
      <div
        style={{
          width: `${pageWidth * (zoom / 100)}px`,
        }}
        className="h-full bg-white relative border-x border-[#d1d1d1] flex items-end shadow-sm"
      >
        {/* Left Margin Gray Zone */}
        <div
          style={{ width: `${marginLeft * (zoom / 100)}px` }}
          className="absolute left-0 top-0 bottom-0 bg-[#e1dfdd] border-r border-[#bebbb8]"
        />

        {/* Right Margin Gray Zone */}
        <div
          style={{ width: `${marginRight * (zoom / 100)}px` }}
          className="absolute right-0 top-0 bottom-0 bg-[#e1dfdd] border-l border-[#bebbb8]"
        />

        {/* Ruler Tick Marks & Numbers */}
        <div className="w-full h-full relative z-10 flex text-[9px] text-[#605e5c]">
          {Array.from({ length: inches + 1 }).map((_, i) => (
            <div
              key={i}
              style={{ left: `${i * 96 * (zoom / 100)}px` }}
              className="absolute bottom-0 flex flex-col items-center"
            >
              {/* Major tick mark */}
              <div className="h-2 w-[1px] bg-[#8a8886]" />
              <span className="text-[8px] -mt-0.5">{i}</span>
            </div>
          ))}

          {/* Sub tick marks every 1/4 inch */}
          {Array.from({ length: inches * 4 }).map((_, i) => (
            <div
              key={`sub-${i}`}
              style={{ left: `${(i * 24 + 12) * (zoom / 100)}px` }}
              className="absolute bottom-0 h-1 w-[1px] bg-[#c8c6c4]"
            />
          ))}
        </div>

        {/* First Line Indent Marker (Upper triangle ▼) */}
        <div
          style={{ left: `${marginLeft * (zoom / 100) - 4}px` }}
          className="absolute top-0 z-20 cursor-ew-resize group"
          title="First Line Indent"
        >
          <div className="w-0 h-0 border-l-[4px] border-l-transparent border-r-[4px] border-r-transparent border-t-[6px] border-t-slate-700 group-hover:border-t-[#185abd]" />
        </div>

        {/* Left Indent Marker (Lower triangle ▲ + rectangle) */}
        <div
          style={{ left: `${marginLeft * (zoom / 100) - 4}px` }}
          className="absolute bottom-0 z-20 cursor-ew-resize group"
          title="Left Indent"
        >
          <div className="w-0 h-0 border-l-[4px] border-l-transparent border-r-[4px] border-r-transparent border-b-[6px] border-b-slate-700 group-hover:border-b-[#185abd]" />
          <div className="w-2 h-1 bg-slate-700 group-hover:bg-[#185abd] -mt-0.5" />
        </div>

        {/* Right Indent Marker (▲) */}
        <div
          style={{ right: `${marginRight * (zoom / 100) - 4}px` }}
          className="absolute bottom-0 z-20 cursor-ew-resize group"
          title="Right Indent"
        >
          <div className="w-0 h-0 border-l-[4px] border-l-transparent border-r-[4px] border-r-transparent border-b-[6px] border-b-slate-700 group-hover:border-b-[#185abd]" />
        </div>
      </div>
    </div>
  );
};
