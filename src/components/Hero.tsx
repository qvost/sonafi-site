import { useContext, useEffect, useRef, useState, type PointerEvent } from 'react';
import { ArrowLeft } from 'runeicons-react/icons/ArrowLeft';
import { ArrowRight } from 'runeicons-react/icons/ArrowRight';
import '../immersive.css';
import { Motion } from '../interactive-art/specimens/MotionProvider';
import { Model } from '../interactive-art/specimens/Model';
import { imagePath, patientStories, type PatientStory } from '../sanofi-content';

const chapters = [
  { name: 'Immune cell', slug: 'micro' },
  { ...patientStories[0], slug: 'celine' },
  { ...patientStories[1], slug: 'xavier' },
  { ...patientStories[2], slug: 'wei' },
] as const;

export function Hero({ onStory }: { onStory: (story: PatientStory) => void }) {
  const motion = useContext(Motion);
  const [active, setActive] = useState(0);
  const [failed, setFailed] = useState(false);
  const pictures = useRef<HTMLDivElement>(null);
  const start = useRef<number | null>(null);
  const wanted = useRef(0);
  useEffect(() => {
    const cover = pictures.current?.parentElement;
    if (!cover || active !== 0 || !motion?.playing || !window.IntersectionObserver) return;
    let frame = 0;
    const update = () => {
      frame = 0;
      const { top, height } = cover.getBoundingClientRect();
      const travel = Math.min(1, Math.max(0, -top / height));
      cover.style.setProperty('--travel', String(travel));
    };
    const schedule = () => {
      if (!frame) frame = requestAnimationFrame(update);
    };
    const observer = new IntersectionObserver(([entry]) => {
      if (entry.isIntersecting) window.addEventListener('scroll', schedule, { passive: true });
      else window.removeEventListener('scroll', schedule);
      schedule();
    });
    observer.observe(cover);
    window.addEventListener('resize', schedule);
    return () => {
      observer.disconnect();
      cancelAnimationFrame(frame);
      window.removeEventListener('scroll', schedule);
      window.removeEventListener('resize', schedule);
      cover.style.removeProperty('--travel');
    };
  }, [active, motion?.playing]);
  const story = chapters[active];
  // The portraits overlap the cover, so native lazy loading would fetch every slide.
  function preparePortrait(index: number) {
    const item = chapters[index];
    if (item.slug === 'micro') return;
    const photo = pictures.current?.children[index].querySelector('img');
    if (photo && (!photo.src || (photo.complete && !photo.naturalWidth)))
      photo.src = imagePath(item.image);
    return photo;
  }
  const change = async (step: number) => {
    const next = (wanted.current + step + chapters.length) % chapters.length;
    wanted.current = next;
    const scene = pictures.current?.children[next];
    if (!scene) return;
    const photo = preparePortrait(next);
    try {
      if (photo) await photo.decode();
    } catch {
      if (next === wanted.current) {
        setFailed(true);
        wanted.current = active;
      }
      return;
    }
    if (next !== wanted.current) return;
    setFailed(false);
    if (next === active) return;
    const prior = pictures.current?.children[active];
    pictures.current?.getAnimations({ subtree: true }).forEach((a) => {
      if (a.effect?.getTiming().iterations !== Infinity && !('transitionProperty' in a)) a.finish();
    });
    setActive(next);
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const timing = { duration: 850, easing: 'cubic-bezier(.76,0,.15,1)' };
    const sign = Math.sign(step);
    const origin = sign > 0 ? '84%' : '16%';
    prior?.animate(
      [
        { opacity: 1, zIndex: '1' },
        { opacity: 1, zIndex: '1' },
      ],
      timing,
    );
    prior
      ?.querySelector('.portrait')
      ?.animate(
        [{ transform: 'none' }, { transform: 'translateX(' + -6 * sign + '%) scale(1.13)' }],
        timing,
      );
    scene.animate(
      [
        { clipPath: 'circle(0% at ' + origin + ' 72%)' },
        { clipPath: 'circle(120% at ' + origin + ' 72%)' },
      ],
      timing,
    );
    if (next !== 0)
      photo?.animate(
        [{ transform: 'translateX(' + 6 * sign + '%) scale(1.15)' }, { transform: 'none' }],
        { duration: 1100, easing: 'cubic-bezier(.33,.08,.12,1)' },
      );
  };
  function pan(e: PointerEvent<HTMLElement>) {
    if (
      e.pointerType !== 'mouse' ||
      !pictures.current ||
      !motion?.playing ||
      matchMedia('(prefers-reduced-motion: reduce)').matches
    )
      return;
    pictures.current.style.setProperty('--dx', (e.clientX / innerWidth - 0.5) * -18 + 'px');
    pictures.current.style.setProperty('--dy', (e.clientY / innerHeight - 0.5) * -12 + 'px');
  }
  return (
    <section
      id="top"
      className="cover"
      data-moving={motion?.playing && !motion.obscured && active === 0}
      aria-label="Featured stories"
      onPointerMove={pan}
      onPointerLeave={() => pictures.current?.removeAttribute('style')}
      onPointerDown={(e) => {
        if (e.target instanceof Element && !e.target.closest('button,a,canvas')) {
          start.current = e.clientX;
          e.currentTarget.setPointerCapture(e.pointerId);
        }
      }}
      onPointerCancel={() => (start.current = null)}
      onPointerUp={(e) => {
        if (start.current !== null && Math.abs(start.current - e.clientX) > 50)
          change(Math.sign(start.current - e.clientX));
        start.current = null;
      }}
      onKeyDown={(e) => {
        if (!e.defaultPrevented && (e.key === 'ArrowRight' || e.key === 'ArrowLeft')) {
          e.preventDefault();
          change(e.key === 'ArrowRight' ? 1 : -1);
        }
      }}
    >
      <div className="pictures" ref={pictures}>
        {chapters.map((item, i) => (
          <div
            key={item.slug}
            className={'scene ' + item.slug}
            data-active={i === active}
            inert={i !== active}
          >
            {item.slug === 'micro' ? (
              <>
                <div className="drift">
                  <i />
                  <i />
                  <i />
                  <i />
                  <i />
                  <i />
                </div>
                <div className="near-cell" />
                <Model kind="cell" cover active={active === 0} />
              </>
            ) : (
              <img className="portrait" alt="" />
            )}
          </div>
        ))}
      </div>
      <div className="intro">
        <h1>
          Chasing
          <br />
          miracles<span>.</span>
        </h1>
        <p>At Sanofi, we study how the immune system works to develop new medicines and vaccines.</p>
        <a className="cta" href="#science">
          Explore our science <ArrowRight size={23} />
        </a>
      </div>
      <div className="foot">
        <div className="controls">
          <button
            aria-label="Previous story"
            onPointerEnter={() => preparePortrait((active + chapters.length - 1) % chapters.length)}
            onClick={() => change(-1)}
          >
            <ArrowLeft />
          </button>
          <button
            aria-label="Next story"
            onPointerEnter={() => preparePortrait((active + 1) % chapters.length)}
            onClick={() => change(1)}
          >
            <ArrowRight />
          </button>
          <div className="steps">
            {chapters.map((item, i) => (
              <button
                key={item.slug}
                aria-label={'Show ' + item.name}
                aria-pressed={i === active}
                onPointerEnter={() => preparePortrait(i)}
                onClick={() => change(i - wanted.current)}
              >
                <i />
              </button>
            ))}
          </div>
        </div>
        <div aria-live="polite" className="feature">
          {failed && <span>Photo unavailable. Try again.</span>}
          {story.slug !== 'micro' && (
            <button aria-haspopup="dialog" className="meet" onClick={() => onStory(story)}>
              <img key={story.slug} src={imagePath(story.slug + '-second.webp')} alt="" />
              <span key={story.name}>
                Meet {story.name}
                <small>{story.role}</small>
              </span>
              <ArrowRight size={24} />
            </button>
          )}
        </div>
      </div>
    </section>
  );
}
