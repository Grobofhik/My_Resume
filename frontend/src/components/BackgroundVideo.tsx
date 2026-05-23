export const BackgroundVideo = () => {
  return (
    <div className="fixed top-0 left-0 w-full h-full -z-10 overflow-hidden bg-slate-950">
      {/* Затемнение и блюр сделаны гораздо слабее */}
      <div className="absolute inset-0 bg-slate-950/40 backdrop-blur-[2px] z-10" />
      
      {/* Легкая виньетка, чтобы текст в центре читался, а края уходили в тень */}
      <div className="absolute inset-0 bg-[radial-gradient(circle_at_center,transparent_0%,rgba(2,6,23,0.6)_100%)] z-20 pointer-events-none" />
      
      <video
        autoPlay
        loop
        muted
        playsInline
        className="absolute top-1/2 left-1/2 w-auto min-w-full min-h-full max-w-none -translate-x-1/2 -translate-y-1/2 object-cover opacity-70"
      >
        <source src="/background.mp4" type="video/mp4" />
      </video>
    </div>
  );
};
