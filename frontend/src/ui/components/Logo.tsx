/**
 * Marca do Mesotecto: simbolo (blocos de uma falha geologica com o epicentro em vermelho)
 * seguido do nome. As imagens ficam em /public e foram geradas a partir de MESOTECTO.jpeg.
 * O texto alternativo fica no link que envolve a marca, por isso as imagens usam alt="".
 */
export function Logo({ comNome = true }: { comNome?: boolean }) {
  return (
    <>
      <img src="/logo-simbolo.png" alt="" width={79} height={32} />
      {comNome && <img src="/logo-nome.png" alt="" width={134} height={18} />}
    </>
  );
}
