# OrderBench

[Visit the OrderBench website](https://csu-jpg.github.io/orderbench.github.io/)

[![arXiv](assets/images/arxiv-badge.svg)](https://arxiv.org/abs/2612.24283)&nbsp;&nbsp;[![Code](assets/images/code-badge.svg)](https://github.com/CSU-JPG/OrderBench)&nbsp;&nbsp;[![Dataset](assets/images/dataset-badge.svg)](https://huggingface.co/datasets/CSU-JPG/OrderBench)

OrderBench evaluates temporal and causal reasoning in multimodal models, world models, and embodied AI systems. It covers 4,000 five-frame sequences across 74 subcategories in two domains, Daily Life and Robot.

This repository hosts the project website. Its interactive demos let you reorder shuffled frames, estimate progress toward a goal, and predict the next frame. You can also explore dataset examples and compare model results across the three tasks.

## Preview locally

From the repository root, run `python -m http.server 8000 --bind 127.0.0.1` and open [the local preview](http://127.0.0.1:8000/). The demos run in your browser using bundled examples. No model or API key is required.

In **Dataset Examples**, each domain shows five sequences at a time. Scroll inside a domain to see the remaining examples. For model evaluation, follow the [evaluation guide](https://github.com/CSU-JPG/OrderBench#evaluate-your-model).
