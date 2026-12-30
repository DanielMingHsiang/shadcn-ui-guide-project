import * as React from "react"

import { cn } from "@/lib/utils"

/**
 * Prose wrapper for content you do not control element-by-element (rendered
 * Markdown/MDX, CMS HTML). It applies the official typography-* demo classes to
 * descendants with Tailwind child/descendant variants, so no typography plugin
 * is needed. Uses logical properties (ms-/ps-/border-s) so it also works in RTL.
 */
export function Prose({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <div
      className={cn(
        "max-w-prose text-foreground",
        "[&_h1]:scroll-m-20 [&_h1]:text-4xl [&_h1]:font-extrabold [&_h1]:tracking-tight [&_h1]:text-balance",
        "[&_h2]:mt-10 [&_h2]:scroll-m-20 [&_h2]:border-b [&_h2]:pb-2 [&_h2]:text-3xl [&_h2]:font-semibold [&_h2]:tracking-tight [&_h2]:first:mt-0",
        "[&_h3]:mt-8 [&_h3]:scroll-m-20 [&_h3]:text-2xl [&_h3]:font-semibold [&_h3]:tracking-tight",
        "[&_h4]:mt-6 [&_h4]:scroll-m-20 [&_h4]:text-xl [&_h4]:font-semibold [&_h4]:tracking-tight",
        "[&_p]:leading-7 [&_p:not(:first-child)]:mt-6",
        "[&_a]:font-medium [&_a]:text-primary [&_a]:underline [&_a]:underline-offset-4",
        "[&_blockquote]:mt-6 [&_blockquote]:border-s-2 [&_blockquote]:ps-6 [&_blockquote]:italic",
        "[&_ul]:my-6 [&_ul]:ms-6 [&_ul]:list-disc [&_ol]:my-6 [&_ol]:ms-6 [&_ol]:list-decimal [&_li]:mt-2",
        "[&_:not(pre)>code]:rounded [&_:not(pre)>code]:bg-muted [&_:not(pre)>code]:px-[0.3rem] [&_:not(pre)>code]:py-[0.2rem] [&_:not(pre)>code]:font-mono [&_:not(pre)>code]:text-sm [&_:not(pre)>code]:font-semibold",
        "[&_table]:my-6 [&_table]:w-full [&_th]:border [&_th]:px-4 [&_th]:py-2 [&_th]:text-start [&_th]:font-bold [&_td]:border [&_td]:px-4 [&_td]:py-2 [&_td]:text-start [&_tr]:even:bg-muted",
        className
      )}
      {...props}
    />
  )
}

export default function ProseDemo() {
  return (
    <Prose>
      <h2>Release notes</h2>
      <p>
        This build adds <code>Prose</code>, a wrapper for <a href="#changes">rendered Markdown</a>.
      </p>
      <blockquote>Style once at the container, not on every element.</blockquote>
      <ul>
        <li>Headings, paragraphs and lists</li>
        <li>Inline code and links</li>
      </ul>
      <table>
        <thead>
          <tr>
            <th>Element</th>
            <th>Source</th>
          </tr>
        </thead>
        <tbody>
          <tr>
            <td>h2</td>
            <td>registry/examples/typography-h2.tsx</td>
          </tr>
          <tr>
            <td>blockquote</td>
            <td>registry/examples/typography-blockquote.tsx</td>
          </tr>
        </tbody>
      </table>
    </Prose>
  )
}
