// Run at 412 by 520 on a fresh homepage, before scrolling. See docs/performance-3d.md.
(async () => {
  const canvas = document.querySelector('.study-model canvas');
  const frame = () => new Promise(requestAnimationFrame);
  if (canvas.getBoundingClientRect().top <= innerHeight + 120 || canvas.classList.contains('interactive')) {
    throw Error('The science model must start outside the preload margin');
  }
  const topics = [...document.querySelectorAll('#science .topics button')];
  const vaccines = topics.find((button) => button.textContent === 'Vaccines');
  if (!document.querySelector('.main-model [aria-label="Pause rotation"]')) {
    throw Error('Start with motion enabled and the homepage cell ready');
  }
  topics.find((button) => button.textContent === 'Immunology').click();
  await frame();
  if (!canvas.ariaLabel.startsWith('Immune cell.')) throw Error('First topic did not open');
  const getContext = canvas.getContext;
  let context, draw, pose;
  try {
    canvas.getContext = function (...args) {
      context = getContext.apply(this, args);
      delete canvas.getContext;
      draw = context.drawArrays;
      context.drawArrays = function (...params) {
        draw.apply(this, params);
        if (pose) return;
        const program = this.getParameter(this.CURRENT_PROGRAM);
        pose = this.getUniform(program, this.getUniformLocation(program, 'pose'));
      };
      // Select a new topic after setup begins but before the viewer is available.
      queueMicrotask(() => vaccines.click());
      return context;
    };
    canvas.scrollIntoView({ block: 'center', behavior: 'instant' });
    const deadline = performance.now() + 10000;
    while (!pose || canvas.tabIndex !== 0) {
      if (performance.now() > deadline) throw Error('Missing interactive science frame');
      await frame();
    }
    if (vaccines.ariaExpanded !== 'true' || !canvas.ariaLabel.startsWith('Antibody.')) {
      throw Error('The Vaccines topic did not open');
    }
    if (pose[0] !== 0 || pose[1] !== 0 || pose[2] !== 1) {
      throw Error('Expected the antibody on the first draw, got weights ' + pose);
    }
    return { topic: 'Vaccines', firstPose: [...pose] };
  } finally {
    delete canvas.getContext;
    if (context) context.drawArrays = draw;
  }
})();
