/* Shared, offline mission and vehicle definitions. Distances are world units. */
(function () {
  "use strict";
  const vehicles = {
    car: { label: "小轿车", length: 46, width: 24, wheelbase: 0.58, steer: 0.56, accel: 82, reverseAccel: 66, brake: 142, drag: 42, forward: 112, reverse: 76, response: 7, color: "#f05b32", note: "短轴距 · 转向平顺 · 松脚收速快" },
    // Convert the requested dashboard km/h caps to world units (HUD factor: 0.18).
    van: { label: "小货车", length: 80, width: 34, wheelbase: 0.67, steer: 0.59, accel: 52, reverseAccel: 42, brake: 94, drag: 25, forward: 18 / 0.18, reverse: 12 / 0.18, response: 6, color: "#e7a83d", note: "车长约为轿车的 1.7 倍 · 转弯留足空间" },
    truck: { label: "大卡车", length: 128, width: 40, wheelbase: 0.73, steer: 0.56, accel: 32, reverseAccel: 28, brake: 62, drag: 15, forward: 16 / 0.18, reverse: 10 / 0.18, response: 3.6, color: "#65a6bd", note: "车长约为轿车的 2.8 倍 · 长货厢，大惯性" },
  };
  const chapters = ["基础入门", "街道实战", "小货车", "大卡车"];
  // legacyId preserves the original layout seed and migrates v2 records by mission.
  // Every mission has a stable layout. A restart never changes its geometry.
  const levels = [
    [1, "宽位倒库", "car", "reverse", "wide", 100, 42, "车尾朝里倒进黄框，松开踏板停稳"],
    [2, "左侧倒库", "car", "reverse", "left", 90, 38, "车位换到另一侧，先留出打方向的空间"],
    [3, "标准侧方", "car", "parallel", "parallel", 100, 45, "倒进前后两辆车之间，车头朝右"],
    [6, "绕过花坛", "car", "reverse", "garden", 110, 48, "绕过大花坛，留出车头摆动空间再倒库"],
    [19, "借道入位", "car", "parallel", "street-detour", 130, 65, "提前向上借道，绕过装卸货车，再向左摆正、侧方倒入黄框"],
    [20, "停车再出发", "car", "parallel", "street-merge", 160, 80, "先侧方倒入黄框，停稳后观察来车，驶入绿色出口停稳"],
    [9, "货车初体验", "van", "reverse", "wide", 130, 60, "换上小货车，先感受更长的车身"],
    [10, "窄门进院", "van", "reverse", "gate", 140, 65, "先在院外摆正，再倒过窄门"],
    [21, "便利店卸货", "van", "parallel", "street-shop", 160, 78, "小货车侧方倒入店前卸货区，车头朝右，注意长车身摆动"],
    [13, "大车第一课", "truck", "reverse", "wide", 160, 76, "转弯需要更多空间，提前收油刹车"],
    [15, "长车侧方", "truck", "parallel", "parallel", 170, 85, "车尾先倒进黄框，车头朝右；可多次修正"],
    [24, "卸货再出发", "truck", "parallel", "street-dispatch", 250, 130, "大卡车先倒入卸货位停稳，再观察来车，驶入绿色出口"],
  ].map(function (row, index) {
    return { id: index + 1, legacyId: row[0], chapter: Math.floor(index / 3), title: row[1], vehicle: row[2], mode: row[3], layout: row[4], time: row[5], starTime: row[6], hint: row[7], seed: 40400 + (row[0] - 1) * 997 };
  });
  function advance(pose, distance, steer, vehicle, scale) {
    const axle = vehicle.length * scale * 0.30;
    const angle = pose.angle + distance / (vehicle.length * vehicle.wheelbase * scale) * Math.tan(steer * vehicle.steer);
    return {
      x: pose.x - Math.cos(pose.angle) * axle + Math.cos(angle) * (distance + axle),
      y: pose.y - Math.sin(pose.angle) * axle + Math.sin(angle) * (distance + axle),
      angle: Math.atan2(Math.sin(angle), Math.cos(angle)),
    };
  }
  window.ParkingChallenges = { vehicles: vehicles, chapters: chapters, levels: levels, advance: advance };
})();
