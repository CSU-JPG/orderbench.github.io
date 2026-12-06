/* Transcribed from the supplied manuscript, Tables 1, 2 and 4.
   Ranking arrays: [Exact accuracy, L, K, P]. Generation: [CLIP, LPIPS, SSIM].
   Domain order is always Daily Life, Robot (Table 4 originally reverses it). */
window.ORDERBENCH_DATA = {
  ordering: {
    title: 'Multi-image temporal ordering', source: 'Table 1 · Image-only condition',
    description: 'Image-only evaluation of five-frame ordering. Higher is better for all metrics (0–100).',
    metrics: ['Acc.', 'L', 'K', 'P'], directions: [1, 1, 1, 1],
    models: [
      {name:'GPT-4o',type:'Proprietary',daily:[26.26,74.47,73.82,64.92],robot:[6.60,61.07,56.60,42.45]},
      {name:'GPT-5',type:'Proprietary',daily:[36.85,79.18,79.14,71.62],robot:[21.95,69.72,65.90,55.99]},
      {name:'Gemini-3-Flash',type:'Proprietary',daily:[21.05,72.46,72.00,62.11],robot:[11.05,65.12,61.95,49.95]},
      {name:'Claude-4-sonnet',type:'Proprietary',daily:[27.55,73.42,71.77,62.82],robot:[14.60,64.36,59.71,48.82]},
      {name:'Qwen3-VL-flash',type:'Open-source',daily:[19.50,70.59,68.89,58.56],robot:[9.50,61.77,56.30,43.97]},
      {name:'Qwen3-VL-8B-Instruct',type:'Open-source',daily:[15.65,68.25,65.94,55.00],robot:[5.00,59.24,52.94,39.27]},
      {name:'Qwen2.5-VL-72B-Instruct',type:'Open-source',daily:[26.50,75.73,73.38,62.73],robot:[8.00,63.24,58.53,43.72]},
      {name:'GLM4.5V',type:'Open-source',daily:[15.37,69.07,65.96,53.61],robot:[9.86,66.36,61.77,46.94]}
    ]
  },
  progress: {
    title: 'Event progress estimation', source: 'Table 2 · Goal-conditioned progress',
    description: 'Goal-conditioned progress estimation, evaluated by the induced temporal ordering (0–100; higher is better).',
    metrics: ['Acc.', 'L', 'K', 'P'], directions: [1, 1, 1, 1],
    models: [
      {name:'GPT-4o',type:'MLLM',daily:[23.70,73.80,74.14,64.82],robot:[7.95,63.43,60.84,47.56]},
      {name:'GPT-5',type:'MLLM',daily:[36.70,79.62,80.58,73.20],robot:[27.00,75.93,76.16,67.41]},
      {name:'Gemini-3-Flash',type:'MLLM',daily:[21.15,73.27,73.97,64.17],robot:[11.65,68.07,67.15,55.69]},
      {name:'Qwen3-VL-8B-Instruct',type:'MLLM',daily:[8.25,65.37,63.41,50.62],robot:[2.90,58.96,53.87,39.04]},
      {name:'Qwen2.5-VL-72B-Instruct',type:'MLLM',daily:[15.65,70.14,69.38,58.60],robot:[4.75,60.84,57.02,42.62]},
      {name:'GLM4.5V',type:'MLLM',daily:[17.22,69.45,67.80,57.07],robot:[3.43,59.18,54.50,39.76]},
      {name:'Gemini-robotics-er-1.5-preview',type:'VLA',daily:[30.65,77.15,77.58,69.08],robot:[10.89,64.79,62.45,49.81]}
    ]
  },
  prediction: {
    title: 'Future-frame prediction', source: 'Table 4 · 300-sequence generation subset',
    description: 'Fifth-frame generation from four ordered frames and an event description. CLIP and SSIM: higher is better. LPIPS: lower is better.',
    metrics: ['CLIP', 'LPIPS', 'SSIM'], directions: [1, -1, 1],
    models: [
      {name:'GPT-4o + Wan2.5-T2I',type:'Language-mediated pipeline',daily:[0.7238,0.5686,0.0893],robot:[0.6626,0.5478,0.0667]},
      {name:'Emu3.5',type:'World model · 34B',daily:[0.8628,0.4733,0.4544],robot:[0.8783,0.4582,0.4077]}
    ]
  }
};
