export function decorarHall({
  caixa,
  cil,
  linha,
  madeira,
  nogueira,
  moldura,
  ouro,
  vinho,
  papel,
  mat,
  luz,
}) {
  const marfim = mat(0xc5b99b),
    vermelho = mat(0x571e26),
    chama = mat(0xffbb55);
  chama.emissive.setHex(0xff8b22);
  chama.emissiveIntensity = 2;
  // Consoles against the right wall, away from both doors.
  for (const z of [4.35, 10.3, 15.8]) {
    const x = 3.48;
    caixa("console-tampo", x, 0.95, z, 0.63, 0.12, 1.25, madeira, true);
    caixa("console-saia", x, 0.78, z, 0.53, 0.23, 1.12, nogueira);
    for (const dx of [-0.22, 0.22])
      for (const dz of [-0.48, 0.48]) {
        cil(x + dx, 0.38, z + dz, 0.055, 0.035, 0.76, moldura);
        cil(x + dx, 0.58, z + dz, 0.075, 0.075, 0.13, nogueira);
      }
    for (const dz of [-0.35, 0.35]) {
      cil(x, 1.03, z + dz, 0.105, 0.13, 0.07, ouro);
      cil(x, 1.2, z + dz, 0.035, 0.035, 0.28, marfim);
      cil(x, 1.38, z + dz, 0.012, 0.033, 0.09, chama);
    }
    for (let i = 0; i < 3; i++)
      caixa(
        "livro-console",
        x,
        0.99 + i * 0.045,
        z,
        0.25,
        0.04,
        0.25,
        i % 2 ? vinho : nogueira
      );
  }
  // Tall grandfather clock on the far wall, not in the exit or stair route.
  const x = 3.05,
    z = 16.72;
  caixa("relogio-caixa", x, 1.22, z, 0.65, 2.44, 0.36, nogueira, true);
  caixa("relogio-cornija", x, 2.48, z, 0.78, 0.14, 0.44, moldura);
  caixa("relogio-painel", x, 0.91, z - 0.2, 0.43, 1.22, 0.04, madeira);
  const face = cil(x, 1.99, z - 0.22, 0.24, 0.24, 0.05, marfim);
  face.rotation.x = Math.PI / 2;
  for (let i = 0; i < 12; i++) {
    const a = (i * Math.PI) / 6;
    const o = cil(
      x + Math.sin(a) * 0.2,
      1.99 + Math.cos(a) * 0.2,
      z - 0.255,
      0.012,
      0.012,
      0.025,
      nogueira
    );
    o.rotation.x = Math.PI / 2;
  }
  linha([x, 1.99, z - 0.28], [x - 0.105, 2.06, z - 0.28], 0.012, nogueira);
  linha([x, 1.99, z - 0.28], [x, 2.15, z - 0.28], 0.009, nogueira);
  // Ceiling beams across the open hall, not at gallery head height.
  for (const zz of [4, 6, 8, 10, 12, 14, 16])
    caixa("viga-teto", 0, 5.96, zz, 7.95, 0.32, 0.22, nogueira);
  // Aged red fabric accents on tall wall panels, with brass ties.
  for (const zz of [4.2, 10.2, 15.7]) {
    for (let i = 0; i < 8; i++) {
      const o = cil(
        3.87 - (i % 2) * 0.045,
        4.68,
        zz + (i - 3.5) * 0.085,
        0.067,
        0.067,
        2.16,
        vermelho
      );
    }
    caixa("cortina-amarra", 3.76, 4.15, zz, 0.1, 0.09, 0.7, ouro);
  }
}
