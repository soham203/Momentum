/** A real screenshot of the app in a phone frame, over a photo. */
export function PhoneShot({ photo, screenshot, alt }: { photo: string; screenshot: string; alt: string }) {
  return (
    <div className="relative flex h-120 items-start justify-center overflow-hidden pt-10 lg:my-10 lg:h-140 lg:self-center lg:rounded-[4rem]">
      <img src={photo} alt="" className="absolute inset-0 h-full w-full object-cover" />
      <img
        src={screenshot}
        alt={alt}
        width={780}
        height={1560}
        className="relative w-64 rounded-[2rem] border-8 border-[#201c14] shadow-2xl lg:w-72"
      />
    </div>
  );
}
