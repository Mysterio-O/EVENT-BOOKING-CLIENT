"use client";

import React from "react";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";

export interface BarChartDatum {
  label: string;
  value: number;
  formattedValue: string;
  sublabel?: string;
}

interface SimpleBarChartProps {
  title: string;
  description?: string;
  data: BarChartDatum[];
  emptyMessage?: string;
  barColorClassName?: string;
}

export function SimpleBarChart({
  title,
  description,
  data,
  emptyMessage = "No chart data available yet.",
  barColorClassName = "bg-primary",
}: SimpleBarChartProps) {
  const maxVal = Math.max(...data.map((d) => d.value), 0);

  return (
    <Card className="border-border/80 shadow-xs">
      <CardHeader className="pb-3">
        <CardTitle className="text-base font-semibold">{title}</CardTitle>
        {description && <CardDescription>{description}</CardDescription>}
      </CardHeader>
      <CardContent>
        {data.length === 0 ? (
          <p className="py-8 text-center text-sm text-muted-foreground">
            {emptyMessage}
          </p>
        ) : (
          <div className="space-y-4">
            {data.map((item) => {
              const pct =
                maxVal > 0 ? Math.max((item.value / maxVal) * 100, item.value > 0 ? 4 : 0) : 0;
              return (
                <div key={item.label} className="space-y-1.5">
                  <div className="flex items-center justify-between gap-2 text-sm">
                    <div className="min-w-0">
                      <span className="font-medium truncate block">
                        {item.label}
                      </span>
                      {item.sublabel && (
                        <span className="text-xs text-muted-foreground block">
                          {item.sublabel}
                        </span>
                      )}
                    </div>
                    <span className="font-mono text-xs font-semibold shrink-0">
                      {item.formattedValue}
                    </span>
                  </div>
                  <div className="h-2.5 w-full overflow-hidden rounded-full bg-muted">
                    <div
                      className={`h-full rounded-full transition-all duration-500 ${barColorClassName}`}
                      style={{ width: `${pct}%` }}
                    />
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </CardContent>
    </Card>
  );
}
