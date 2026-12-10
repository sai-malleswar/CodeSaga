import React from 'react';
import { motion } from 'framer-motion';
import { ArrowRight, ArrowDown } from 'lucide-react';

export default function VisualDiagram({ visual }) {
  if (!visual) return null;

  return (
    <div className="rounded-2xl border border-slate-200 bg-slate-50/70 p-5 dark:border-slate-800 dark:bg-slate-900/50 space-y-4">
      {visual.title && (
        <h4 className="text-sm font-semibold uppercase tracking-wider text-slate-600 dark:text-slate-300">
          {visual.title}
        </h4>
      )}

      {/* Flow diagram */}
      {visual.type === 'flow' && Array.isArray(visual.steps) && (
        <div className="flex flex-wrap items-center gap-2">
          {visual.steps.map((step, idx) => (
            <React.Fragment key={idx}>
              <motion.div
                initial={{ opacity: 0, y: 6 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: idx * 0.06 }}
                className="rounded-xl border border-violet-500/30 bg-white px-4 py-2.5 shadow-sm dark:bg-slate-950"
              >
                <div className="text-xs font-bold text-violet-500 dark:text-violet-300">{step.label}</div>
                {step.detail && (
                  <div className="mt-0.5 text-xs text-slate-600 dark:text-slate-400">{step.detail}</div>
                )}
              </motion.div>
              {idx < visual.steps.length - 1 && (
                <ArrowRight className="h-4 w-4 shrink-0 text-slate-400" />
              )}
            </React.Fragment>
          ))}
        </div>
      )}

      {/* Table visual */}
      {visual.type === 'table' && Array.isArray(visual.headers) && Array.isArray(visual.rows) && (
        <div className="overflow-x-auto rounded-xl border border-slate-200 dark:border-slate-800">
          <table className="w-full text-left text-xs sm:text-sm">
            <thead className="bg-slate-100 text-slate-700 dark:bg-slate-950 dark:text-slate-300">
              <tr>
                {visual.headers.map((h, i) => (
                  <th key={i} className="px-4 py-2.5 font-semibold">
                    {h}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200 bg-white dark:divide-slate-800 dark:bg-slate-900/40">
              {visual.rows.map((row, rIdx) => (
                <tr key={rIdx} className="hover:bg-slate-50 dark:hover:bg-slate-800/40">
                  {row.map((cell, cIdx) => (
                    <td key={cIdx} className="px-4 py-2.5 text-slate-700 dark:text-slate-300 font-mono text-xs sm:text-sm">
                      {cell}
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {/* Memory / Pointer Boxes */}
      {visual.type === 'boxes' && Array.isArray(visual.items) && (
        <div className="flex flex-wrap gap-3">
          {visual.items.map((item, idx) => (
            <motion.div
              key={idx}
              initial={{ opacity: 0, scale: 0.96 }}
              whileInView={{ opacity: 1, scale: 1 }}
              viewport={{ once: true }}
              transition={{ delay: idx * 0.05 }}
              className="min-w-[120px] rounded-xl border border-amber-500/30 bg-white p-3 text-center shadow-sm dark:bg-slate-950"
            >
              <div className="text-[11px] font-mono uppercase tracking-wider text-amber-600 dark:text-amber-300">
                {item.label}
              </div>
              <div className="my-1.5 rounded-lg bg-slate-100 px-3 py-1.5 font-mono text-sm font-bold text-slate-900 dark:bg-slate-900 dark:text-white">
                {item.value}
              </div>
              {item.note && (
                <div className="text-[11px] text-slate-500 dark:text-slate-400">{item.note}</div>
              )}
            </motion.div>
          ))}
        </div>
      )}

      {/* Vertical Stack / Layers */}
      {visual.type === 'layers' && Array.isArray(visual.layers) && (
        <div className="flex flex-col items-center gap-2">
          {visual.layers.map((layer, idx) => (
            <React.Fragment key={idx}>
              <div className="w-full max-w-xl rounded-xl border border-cyan-500/30 bg-white px-4 py-2.5 text-center shadow-sm dark:bg-slate-950">
                <div className="text-xs font-bold text-cyan-600 dark:text-cyan-300">{layer.name}</div>
                {layer.detail && (
                  <div className="text-xs text-slate-600 dark:text-slate-400">{layer.detail}</div>
                )}
              </div>
              {idx < visual.layers.length - 1 && (
                <ArrowDown className="h-4 w-4 text-slate-400" />
              )}
            </React.Fragment>
          ))}
        </div>
      )}

      {visual.caption && (
        <p className="text-xs text-slate-500 dark:text-slate-400 italic">{visual.caption}</p>
      )}
    </div>
  );
}
