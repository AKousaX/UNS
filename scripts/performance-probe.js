
(async () => {
  const durationMs = 600000;
  const bucketMs = 0.1;
  const histogram = new Uint32Array(1024);
  const heaps = [];

  const nav = performance.getEntriesByType('navigation')[0];
  const start = performance.now();

  let previous;
  let frameCount = 0;
  let overflow = 0;
  let longTasks = 0;
  let longTaskMs = 0;
  let hidden = document.hidden;
  let raf;
  let observer;

  const visibility = () => {
    hidden ||= document.hidden;
  };

  document.addEventListener(
    'visibilitychange',
    visibility
  );

  const collectTasks = entries => {
    for (const entry of entries) {
      longTasks++;
      longTaskMs += entry.duration;
    }
  };

  if (
    typeof PerformanceObserver !== 'undefined' &&
    PerformanceObserver.supportedEntryTypes?.includes('longtask')
  ) {
    observer = new PerformanceObserver(list => {
      collectTasks(list.getEntries());
    });

    observer.observe({
      entryTypes: ['longtask']
    });
  }

  const sample = () => {
    if (performance.memory) {
      heaps.push(performance.memory.usedJSHeapSize);
    }
  };

  sample();

  const interval = setInterval(sample, 5000);

  const tick = now => {
    if (previous !== undefined) {
      const delta = now - previous;
      const index = Math.floor(delta / bucketMs);

      if (index >= histogram.length) {
        overflow++;
      } else {
        histogram[index]++;
      }

      frameCount++;
    }

    previous = now;
    raf = requestAnimationFrame(tick);
  };

  try {
    await new Promise(resolve => {
      raf = requestAnimationFrame(tick);
      setTimeout(resolve, durationMs);
    });
  } finally {
    cancelAnimationFrame(raf);
    clearInterval(interval);

    sample();

    if (observer) {
      collectTasks(observer.takeRecords());
      observer.disconnect();
    }

    document.removeEventListener(
      'visibilitychange',
      visibility
    );
  }

  const elapsed = performance.now() - start;

  const percentile = p => {
    if (!frameCount) return null;

    const target = Math.ceil(frameCount * p);
    let cumulative = 0;

    for (let i = 0; i < histogram.length; i++) {
      cumulative += histogram[i];

      if (cumulative >= target) {
        return +((i + 1) * bucketMs).toFixed(2);
      }
    }

    return null;
  };

  const mib = n => +(n / 1048576).toFixed(2);

  const report = {
    probeVersion: '2.0',
    validForegroundSample: !hidden,
    elapsedMs: Math.round(elapsed),

    navigationDOMContentLoadedMs: nav
      ? Math.round(nav.domContentLoadedEventEnd)
      : null,

    navigationLoadMs: nav
      ? Math.round(nav.loadEventEnd)
      : null,

    rafCallbacksPerSecond:
      +(frameCount * 1000 / elapsed).toFixed(2),

    p95FrameIntervalMs: percentile(0.95),
    histogramOverflow: overflow,
    histogramBytes: histogram.byteLength,

    longTasks: observer ? longTasks : null,
    longTaskMs: observer
      ? Math.round(longTaskMs)
      : null,

    heapMiB: heaps.map(mib),

    standalone:
      matchMedia('(display-mode: standalone)').matches,

    online: navigator.onLine
  };

  console.log(
    'UNS PERFORMANCE',
    JSON.stringify(report, null, 2)
  );

  return report;
})();
