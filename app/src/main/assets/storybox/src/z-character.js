/* Poseable drawing of Kevin's supplied transparent Ask Z artwork.
   The 150 by 150 source establishes the silhouette, colors and hand-drawn Z.
   Origin is the ground beneath the feet. One phase turn is a two-step cycle. */
(() => {
  "use strict";
  const blue = "#6aa2b9";
  const cape = "#cf343a";
  const ink = "#08090a";

  const head = new Path2D("M61.5 5.6 L103.3 .7 Q110.5 -.5 112 5.7 L119.3 34.2 Q120 35.7 117.5 36.2 L68.3 41.2 Q65.7 41.6 65 38.8 L57.7 11.4 Q56.6 6.7 61.5 5.6 Z");
  const chest = new Path2D("M65.5 42.8 Q91 41.5 120 42.4 L119.7 73.2 Q119.8 78.8 115.3 79 L72.5 79 Q65 78.8 65.1 73 L65.3 52 Q65.7 47.6 65.5 42.8Z");
  const letter = new Path2D("M81 54.6 Q94.6 51.8 106.1 52 Q106.9 52.4 105.2 54 L88 65 Q97.4 63.4 107.3 63.1 Q109.8 63.6 107.2 65.2 L81.6 68.8 Q78.9 69.5 81.3 66.9 L99.8 54.7 L84 56.4 Q80 57 81 54.6Z");

  function drawLeg(ctx, hipX, footX, swing, lift) {
    const toeY = 146 - lift;
    const kneeX = (hipX + footX) / 2 + swing * .58 + lift * .75;
    ctx.beginPath();
    ctx.moveTo(hipX, 76);
    ctx.quadraticCurveTo(kneeX, 113 - lift * .45, footX + swing, toeY);
    ctx.stroke();
  }

  function drawFYiTZ(ctx, {x, y, height, walking = false, phase = 0, facing = 1, idle = 0, nod = 0}) {
    if (!(height > 0)) return;
    const stride = walking ? Math.sin(phase) : 0;
    const footLift = walking ? Math.cos(phase) : 0;
    const idleBreath = !walking && idle ? -1.4 * Math.sin(idle * 1.45) : 0;
    const rise = (walking ? -2 * Math.abs(stride) : 0) + idleBreath;
    const flutter = walking ? 4 * Math.sin(phase - .65) : (idle ? 2.6 * Math.sin(idle * 1.15 - .4) : 0);
    const direction = facing < 0 ? -1 : 1;

    ctx.save();
    ctx.translate(x, y);
    ctx.scale(direction * height / 150, height / 150);
    ctx.translate(-84, -150);

    // The red cape extends past the left arm in the supplied pose.
    ctx.beginPath();
    ctx.moveTo(67, 76 + rise);
    ctx.bezierCurveTo(55, 98 + rise, 27, 103 + flutter, 2, 107 + flutter);
    ctx.quadraticCurveTo(-2, 108 + flutter, 2, 111 + flutter);
    ctx.bezierCurveTo(15, 124 + flutter, 62, 124 + rise, 86, 115 + rise);
    ctx.bezierCurveTo(101, 110 + rise, 108, 94 + rise, 111, 79 + rise);
    ctx.closePath();
    ctx.fillStyle = cape;
    ctx.fill();

    ctx.lineCap = "round";
    ctx.lineJoin = "round";
    ctx.lineWidth = 8;
    ctx.strokeStyle = ink;
    drawLeg(ctx, 83, 69.5, stride * 15, Math.max(0, footLift) * 10);
    drawLeg(ctx, 104.5, 99.5, -stride * 15, Math.max(0, -footLift) * 10);

    ctx.translate(0, rise);
    ctx.lineWidth = 6.7;
    ctx.beginPath();
    ctx.moveTo(69, 45.2);
    ctx.bezierCurveTo(36, 45, 21, 67, 60.1, 75 + stride * 2);
    ctx.moveTo(119, 46);
    ctx.bezierCurveTo(151, 47.7, 157, 61.6, 127.1, 73.4 - stride * 2);
    ctx.stroke();
    ctx.fillStyle = blue;
    ctx.fill(chest);
    if (nod) {
      ctx.save();
      ctx.translate(87, 42);
      ctx.rotate(nod);
      ctx.translate(-87, -42);
      ctx.fill(head);
      ctx.restore();
    } else {
      ctx.fill(head);
    }

    // Keep the chest lettering legible when Z walks to the left.
    if (direction < 0) {
      ctx.translate(187.5, 0);
      ctx.scale(-1, 1);
    }
    ctx.fillStyle = ink;
    ctx.fill(letter);
    ctx.restore();
  }

  window.drawFYiTZ = drawFYiTZ;
})();
