
import type { InputRichBlock, RichText } from "grammy/types";

type HeadingSize = 1 | 2 | 3 | 4 | 5 | 6;

type TableCell = {
  text: RichText;
  align?: "left" | "center" | "right";
  isHeader?: boolean;
};

type ListItem = {
  label: string;
  blocks: InputRichBlock[];
};

export const richBlocks = {
  paragraph(text: RichText): InputRichBlock {
    return {
      type: "paragraph",
      text,
    };
  },

  heading(
    text: RichText,
    size: HeadingSize = 2,
  ): InputRichBlock {
    return {
      type: "heading",
      text,
      size,
    };
  },

  footer(text: RichText): InputRichBlock {
    return {
      type: "footer",
      text,
    };
  },

  divider(): InputRichBlock {
    return {
      type: "divider",
    };
  },

  quote(
    text: RichText,
    credit?: RichText,
  ): InputRichBlock {
    return {
      type: "blockquote",
      blocks: [
        {
          type: "paragraph",
          text,
        },
      ],
      ...(credit !== undefined ? { credit } : {}),
    };
  },

  expandableQuote(
    text: RichText,
    credit?: RichText,
  ): InputRichBlock {
    return {
      type: "expandable_blockquote",
      blocks: [
        {
          type: "paragraph",
          text,
        },
      ],
      ...(credit !== undefined ? { credit } : {}),
    };
  },

  pullQuote(
    text: RichText,
    credit?: RichText,
  ): InputRichBlock {
    return {
      type: "pullquote",
      text,
      ...(credit !== undefined ? { credit } : {}),
    };
  },

  formula(expression: string): InputRichBlock {
    if (!expression.trim()) {
      throw new Error("Mathematical expression cannot be empty.");
    }

    return {
      type: "mathematical_expression",
      expression,
    };
  },

  list(items: ListItem[]): InputRichBlock {
    if (items.length === 0) {
      throw new Error("Rich message list cannot be empty.");
    }

    for (const item of items) {
      if (!item.label.trim()) {
        throw new Error("List item label cannot be empty.");
      }

      if (item.blocks.length === 0) {
        throw new Error("List item must contain at least one block.");
      }
    }

    return {
      type: "list",
      items,
    };
  },

  table(cells: TableCell[][]): InputRichBlock {
    if (cells.length === 0) {
      throw new Error("Rich message table cannot be empty.");
    }

    const columnCount = cells[0]?.length ?? 0;

    if (columnCount === 0) {
      throw new Error("Rich message table must have at least one column.");
    }

    if (cells.some((row) => row.length !== columnCount)) {
      throw new Error("All table rows must have the same number of columns.");
    }

    return {
      type: "table",
      cells: cells.map((row) =>
        row.map((cell) => ({
          text: cell.text,
          align: cell.align ?? "center",
          valign: "middle",
          ...(cell.isHeader ? { is_header: true as const } : {}),
        })),
      ),
      is_compact: true,
    };
  },
};
