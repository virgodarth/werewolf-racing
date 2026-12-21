// Sample data: invented Vietnamese names, not real people. Several pass 18 code points; one is exactly 40.
window.SAMPLE_NAMES = (() => {
  const fam = ['Nguyễn', 'Trần', 'Lê', 'Phạm', 'Huỳnh', 'Hoàng', 'Võ', 'Đặng', 'Bùi', 'Đỗ', 'Hồ', 'Ngô', 'Dương', 'Lý', 'Trương', 'Tôn Nữ'];
  const mid = ['Thị', 'Văn', 'Ngọc', 'Hoàng', 'Minh', 'Thu', 'Quốc', 'Bảo', 'Mỹ', 'Đức', 'Thanh', 'Phương'];
  const giv = ['Ánh', 'Hà', 'Thảo', 'Khuyên', 'Trường', 'Nguyệt', 'Vỹ', 'Dũng', 'Hương Giang', 'Phượng', 'Tuấn Kiệt', 'Ngọc Trâm', 'Xuân', 'Thịnh', 'Quỳnh Như', 'Hải Đăng', 'Yến', 'Khôi'];
  const out = [
    'Tôn Nữ Thị Hoàng Oanh Phương Thảo Nguyệt', // 40 code points (checked in tools/geometry.mjs)
    'Nguyễn Trường Thương Trước', 'Trương Thị Mỹ Xuân Nguyệt Ánh', 'Huỳnh Ngọc Bảo Khuyên', 'Thu Hà',
  ];
  let i = 0;
  while (out.length < 200) {
    const n = `${fam[i % fam.length]} ${mid[(i * 7) % mid.length]} ${giv[(i * 5) % giv.length]}`;
    if (!out.includes(n)) out.push(n); else out.push(`${n} ${out.length}`);
    i++;
  }
  return out.map((s) => s.normalize('NFC'));
})();
