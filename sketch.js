let previousMinute = -1;

function setup() {
  createCanvas(windowWidth, windowHeight);
  pixelDensity(1);
  textFont('Arial');
  noCursor();
}

function draw() {
  const hr24 = hour();
  const hr12 = hr24 % 12 === 0 ? 12 : hr24 % 12;
  const mn = minute();
  const sc = second();
  const smoothSecond = sc + (millis() % 1000) / 1000;

  // Required by the assignment:
  // log the minute value only when the minute changes.
  if (mn !== previousMinute) {
    console.log('Minute changed:', mn);
    previousMinute = mn;
  }

  background(255, 20, 147);

  drawAtmosphere(mn, smoothSecond);
  drawHourBodies(hr12, mn, smoothSecond);
  drawMinuteHorizon(mn);
  drawSecondPulse(smoothSecond, mn);
  drawLabels(hr12, mn, sc, hr24);
}


/* ==================================================
   ABSTRACT BACKGROUND
================================================== */

function drawAtmosphere(mn, smoothSecond) {
  noStroke();

  // Huge translucent forms shift almost imperceptibly.
  const drift = map(mn, 0, 59, -80, 80);
  const breathe = 1 + 0.035 * sin(frameCount * 0.7);

  push();
  translate(width * 0.18 + drift, height * 0.22);
  scale(breathe);
  fill(255, 235, 218, 22);
  ellipse(0, 0, width * 0.52, width * 0.52);
  pop();

  push();
  translate(width * 0.82 - drift * 0.6, height * 0.72);
  scale(1 / breathe);
  fill(0, 0, 0, 18);
  ellipse(0, 0, width * 0.58, width * 0.58);
  pop();

  // A faint second-based scanning glow.
  const glowX = map(smoothSecond, 0, 60, -width * 0.1, width * 1.1);
  fill(255, 255, 255, 16);
  rect(glowX - 55, 0, 110, height);
}


/* ==================================================
   HOURS = 12 VERTICAL BODIES
================================================== */

function drawHourBodies(hr12, mn, smoothSecond) {
  const sideMargin = max(45, width * 0.055);
  const usableWidth = width - sideMargin * 2;
  const spacing = usableWidth / 12;

  const topY = height * 0.12;
  const bottomY = height * 0.88;

  for (let i = 1; i <= 12; i++) {
    const x = sideMargin + spacing * (i - 0.5);
    const active = i === hr12;

    const baseWidth = spacing * 0.34;
    const bodyWidth = active
      ? baseWidth * 2.35
      : baseWidth;

    const phase = i * 31;
    const minuteInfluence = map(mn, 0, 59, 0, 180);

    if (active) {
      fill(10, 10, 12, 242);
    } else {
      fill(255, 244, 226, 120);
    }

    noStroke();

    beginShape();

    for (let y = topY; y <= bottomY; y += 18) {
      const wave =
        sin(y * 0.018 + phase + minuteInfluence * 0.22) *
        bodyWidth *
        (active ? 0.42 : 0.24);

      curveVertex(
        x - bodyWidth / 2 + wave,
        y
      );
    }

    for (let y = bottomY; y >= topY; y -= 18) {
      const wave =
        sin(y * 0.018 + phase + minuteInfluence * 0.22 + 40) *
        bodyWidth *
        (active ? 0.42 : 0.24);

      curveVertex(
        x + bodyWidth / 2 + wave,
        y
      );
    }

    endShape(CLOSE);

    // Tiny hour labels anchor the abstraction.
    push();
    textAlign(CENTER, CENTER);
    textStyle(BOLD);
    textSize(active ? 15 : 10);

    if (active) {
      fill(255, 255, 255);
    } else {
      fill(20, 20, 20, 150);
    }

    text(nf(i, 2), x, height * 0.93);
    pop();
  }
}


/* ==================================================
   MINUTES = HORIZONTAL HORIZON
================================================== */

function drawMinuteHorizon(mn) {
  const topLimit = height * 0.14;
  const bottomLimit = height * 0.86;

  const y = map(
    mn,
    0,
    59,
    topLimit,
    bottomLimit
  );

  // Dark shadow line.
  stroke(10, 10, 12, 110);
  strokeWeight(12);
  line(0, y, width, y);

  // Main line.
  stroke(255, 255, 255, 235);
  strokeWeight(3);
  line(0, y, width, y);

  // Minute label rides on the horizon.
  noStroke();
  fill(10, 10, 12);
  rect(22, y - 16, 76, 32);

  fill(255);
  textAlign(CENTER, CENTER);
  textStyle(BOLD);
  textSize(11);
  text('MIN ' + nf(mn, 2), 60, y + 1);
}


/* ==================================================
   SECONDS = MOVING PULSE
================================================== */

function drawSecondPulse(smoothSecond, mn) {
  const side = max(45, width * 0.055);

  const x = map(
    smoothSecond,
    0,
    60,
    side,
    width - side
  );

  const y = map(
    mn,
    0,
    59,
    height * 0.14,
    height * 0.86
  );

  const pulse = map(
    sin(frameCount * 8),
    -1,
    1,
    0,
    1
  );

  noStroke();

  // Outer pulse.
  fill(255, 255, 255, 45);
  circle(x, y, 62 + pulse * 26);

  // Middle pulse.
  fill(255, 255, 255, 95);
  circle(x, y, 34 + pulse * 10);

  // Core.
  fill(10, 10, 12);
  circle(x, y, 16);

  fill(255);
  circle(x, y, 5);

  // Second number floats just above the pulse.
  fill(10, 10, 12);
  textAlign(CENTER, BOTTOM);
  textStyle(BOLD);
  textSize(10);
  text(nf(floor(smoothSecond), 2), x, y - 22);
}


/* ==================================================
   KEY + DIGITAL READOUT
================================================== */

function drawLabels(hr12, mn, sc, hr24) {
  const ampm = hr24 >= 12 ? 'PM' : 'AM';

  // Top-left title.
  push();
  noStroke();
  fill(10, 10, 12);
  textAlign(LEFT, TOP);
  textStyle(BOLD);
  textSize(max(18, width * 0.018));
  text('TIME / AS A FIELD', 28, 24);

  textStyle(NORMAL);
  textSize(10);
  text('HOUR = BODY  ·  MINUTE = HORIZON  ·  SECOND = PULSE', 30, 55);
  pop();

  // Tiny exact time: a key, not the primary visual.
  push();
  noStroke();
  fill(10, 10, 12);
  textAlign(RIGHT, BOTTOM);
  textStyle(BOLD);
  textSize(12);

  const exactTime =
    nf(hr12, 2) +
    ':' +
    nf(mn, 2) +
    ':' +
    nf(sc, 2) +
    ' ' +
    ampm;

  text(exactTime, width - 28, height - 24);
  pop();
}


/* ==================================================
   RESPONSIVE
================================================== */

function windowResized() {
  resizeCanvas(windowWidth, windowHeight);
}
