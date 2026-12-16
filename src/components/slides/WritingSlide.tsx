import { WritingShelf } from '../home/Writing';

export function WritingSlide() {
  return (
    <section className="slide writing-slide section writing-section" id="writing" data-slide data-card="writing" aria-labelledby="writing-title">
      <div className="slide-inner slide-inner--single">
        <div className="slide-text">
          <WritingShelf />
        </div>
      </div>
    </section>
  );
}
