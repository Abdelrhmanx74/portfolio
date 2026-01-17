"use client";

import React, { useState, useEffect, useRef } from "react";
import Highlight, { defaultProps } from "prism-react-renderer";
import type { Language } from "prism-react-renderer";
import { ChevronDown, ChevronUp } from "lucide-react";
import theme from "@/lib/codeblockTheme";

type Props = {
  code: string;
  language?: Language | any;
};

export function CodeBlock({ code, language = "tsx" }: Props) {
  const [importsCollapsed, setImportsCollapsed] = useState(true);
  const scrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = 0;
    }
  }, [code]);

  return (
    <Highlight
      {...(defaultProps as any)}
      theme={theme}
      code={code}
      language={language as any}
    >
      {(renderProps: any) => {
        const { className, style, tokens, getLineProps, getTokenProps } =
          renderProps;

        const importLineIndices: number[] = [];
        let inImport = false;
        tokens.forEach((line: any, i: number) => {
          const lineText = line
            .map((t: any) => t.content)
            .join("")
            .trim();
          if (lineText.startsWith("import") || lineText === '"use client";') {
            inImport = true;
            importLineIndices.push(i);
          } else if (inImport) {
            if (lineText.includes("from") || lineText.includes(";")) {
              importLineIndices.push(i);
              inImport = false;
            } else if (lineText.trim() === "" || lineText.startsWith(" ")) {
              importLineIndices.push(i);
            } else {
              inImport = false;
            }
          }
        });

        return (
          <div
            ref={scrollRef}
            className="max-h-[70vh]  overflow-x-auto"
            onWheel={(e) => e.stopPropagation()}
          >
            <pre
              className={`${className}  p-4 text-xs sm:text-sm leading-relaxed whitespace-pre-wrap break-words`}
              style={style}
            >
              {(() => {
                const lines = [];
                let visibleIndex = 0;
                if (importLineIndices.length > 0) {
                  if (importsCollapsed) {
                    lines.push(
                      <div
                        key="collapse-button"
                        className="flex gap-2 sm:gap-4 items-start bg-transparent"
                      >
                        <div className="select-none text-muted-foreground/50 w-8 sm:w-12 text-right pr-2 sm:pr-3 text-[10px] sm:text-xs">
                          ...
                        </div>
                        <div className="flex-1 min-w-0">
                          <button
                            onClick={() => setImportsCollapsed(false)}
                            className="flex items-center gap-1 text-xs text-muted-foreground hover:text-foreground cursor-pointer p-1 rounded hover:bg-muted/50 transition-colors"
                          >
                            <ChevronDown size={12} />
                            Show {importLineIndices.length} imports
                          </button>
                        </div>
                      </div>,
                    );
                  } else {
                    lines.push(
                      <div
                        key="expand-button"
                        className="flex gap-2 sm:gap-4 items-start bg-transparent"
                      >
                        <div className="select-none text-muted-foreground/50 w-8 sm:w-12 text-right pr-2 sm:pr-3 text-[10px] sm:text-xs">
                          ...
                        </div>
                        <div className="flex-1 min-w-0">
                          <button
                            onClick={() => setImportsCollapsed(true)}
                            className="flex items-center gap-1 text-xs text-muted-foreground hover:text-foreground cursor-pointer p-1 rounded hover:bg-muted/50 transition-colors"
                          >
                            <ChevronUp size={12} />
                            Hide imports
                          </button>
                        </div>
                      </div>,
                    );
                  }
                }
                tokens.forEach((line: any, i: number) => {
                  if (importLineIndices.includes(i) && importsCollapsed) return;
                  visibleIndex++;
                  const visibleLineNumber = visibleIndex;
                  const { key: _lk, ...lineProps } = getLineProps({
                    line,
                    key: i,
                  });
                  lines.push(
                    <div
                      key={i}
                      {...lineProps}
                      className="flex gap-2 sm:gap-4 items-start bg-transparent"
                    >
                      <div className="select-none text-muted-foreground/50 w-8 sm:w-12 text-right pr-2 sm:pr-3 text-[10px] sm:text-xs">
                        {String(visibleLineNumber).padStart(3, "0")}
                      </div>
                      <div className="flex-1 min-w-0">
                        {line.map((token: any, idx: number) => {
                          const { key: _tk, ...tokenProps } = getTokenProps({
                            token,
                            key: idx,
                          });
                          return <span key={idx} {...tokenProps} />;
                        })}
                      </div>
                    </div>,
                  );
                });
                return lines;
              })()}
            </pre>
          </div>
        );
      }}
    </Highlight>
  );
}

export default CodeBlock;
