# ACT project page

Project page for **Make Room for the Text: Self-Evolving Agentic Text–Scene Co-Design for Informative Video Generation** (ACT and IVBench).

Live at https://zhenbangdu.github.io/ACT-project-page/ (GitHub Pages, deployed from branch `main`, root).

[arXiv:2612.36434](https://arxiv.org/abs/2612.36434) · [Paper (PDF)](https://arxiv.org/pdf/2612.36434) · [BibTeX](https://zhenbangdu.github.io/ACT-project-page/#bibtex)

Static site: `index.html` plus `static/` (CSS, JS, figures rendered from the paper PDFs, and the comparison videos from the supplementary material). No build step.

## Preview locally

Open `index.html` in a browser, or serve the folder:

```
python -m http.server 8000
```

## Video comparisons

The player reads both tiles from a single 2560 × 1180 MP4. The six-column grid follows the `baselines` list in `static/js/main.js`, with ACT in the last tile. In the videos TTOM comes before EvoSearch. When replacing a comparison, keep this order and export its poster from the frame at 0.00 s. Check the crop coordinates in `drawPair` if the grid layout changes.

## Citation

```bibtex
@misc{du2026makeroomtextselfevolving,
  title         = {Make Room for the Text: Self-Evolving Agentic
                   Text-Scene Co-Design for Informative Video Generation},
  author        = {Zhenbang Du and Yang Jiao and Manan Biyani and
                   Wenke Lee and Yan Gao},
  year          = {2026},
  eprint        = {2612.36434},
  archivePrefix = {arXiv},
  primaryClass  = {cs.CV},
  url           = {https://arxiv.org/abs/2612.36434}
}
```
