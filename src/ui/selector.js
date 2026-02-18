import React, { useState } from 'react';
import { render, Box, Text, useInput, useApp } from 'ink';
import chalk from 'chalk';
import { formatSize, formatPath, formatCategory } from '../utils/format.js';

const { createElement: h } = React;

/**
 * Interactive selector component
 */
function Selector({ items, onSubmit, onCancel }) {
  const [selectedIndex, setSelectedIndex] = useState(0);
  const [checkedItems, setCheckedItems] = useState(new Set());
  const { exit } = useApp();

  useInput((input, key) => {
    // Navigation
    if (key.upArrow) {
      setSelectedIndex(prev => Math.max(0, prev - 1));
    } else if (key.downArrow) {
      setSelectedIndex(prev => Math.min(items.length - 1, prev + 1));
    }
    // Toggle selection
    else if (input === ' ') {
      setCheckedItems(prev => {
        const next = new Set(prev);
        if (next.has(selectedIndex)) {
          next.delete(selectedIndex);
        } else {
          next.add(selectedIndex);
        }
        return next;
      });
    }
    // Select all
    else if (input === 'a' || input === 'A') {
      setCheckedItems(new Set(items.map((_, i) => i)));
    }
    // Deselect all
    else if (input === 'd' || input === 'D') {
      setCheckedItems(new Set());
    }
    // Confirm
    else if (key.return) {
      const selected = items.filter((_, i) => checkedItems.has(i));
      onSubmit(selected);
      exit();
    }
    // Quit
    else if (input === 'q' || input === 'Q' || key.escape) {
      onCancel();
      exit();
    }
  });

  // Calculate totals
  const selectedItems = items.filter((_, i) => checkedItems.has(i));
  const totalSize = selectedItems.reduce((sum, item) => sum + item.size, 0);

  return h(Box, { flexDirection: 'column' },
    h(Box, { marginBottom: 1 },
      h(Text, { bold: true },
        chalk.cyan('CleanStack') + ' - Select directories to delete (Space to toggle, Enter to confirm, Q to quit)'
      )
    ),

    h(Box, { flexDirection: 'column', marginBottom: 1 },
      items.map((item, index) => {
        const isSelected = index === selectedIndex;
        const isChecked = checkedItems.has(index);

        const checkbox = isChecked ? chalk.green('☑') : '☐';
        const cursor = isSelected ? chalk.cyan('❯') : ' ';
        const itemText = `${cursor} ${checkbox} ${formatCategory(item.category)} ${item.name}`;
        const sizeText = formatSize(item.size);
        const pathText = chalk.dim(formatPath(item.path, 50));

        return h(Box, { key: index, flexDirection: 'column' },
          h(Box, null,
            h(Box, { width: 60 },
              h(Text, null, itemText)
            ),
            h(Box, null,
              h(Text, null, chalk.yellow(sizeText))
            )
          ),
          h(Box, { marginLeft: 4 },
            h(Text, null, pathText)
          )
        );
      })
    ),

    h(Box, { borderStyle: 'single', borderColor: 'cyan', padding: 1 },
      h(Box, { flexDirection: 'column' },
        h(Text, null,
          h(Text, { bold: true }, 'Selected: '),
          h(Text, null, `${checkedItems.size} directories`)
        ),
        h(Text, null,
          h(Text, { bold: true }, 'Total size: '),
          h(Text, null, chalk.yellow(formatSize(totalSize)))
        )
      )
    ),

    h(Box, { marginTop: 1 },
      h(Text, { dimColor: true },
        'Controls: ↑/↓ Navigate | Space Toggle | A Select All | D Deselect All | Enter Confirm | Q Quit'
      )
    )
  );
}

/**
 * Show interactive selector and return selected items
 */
export async function showSelector(items) {
  return new Promise((resolve) => {
    let selectedItems = [];
    let cancelled = false;

    const handleSubmit = (selected) => {
      selectedItems = selected;
    };

    const handleCancel = () => {
      cancelled = true;
    };

    const { waitUntilExit } = render(
      h(Selector, {
        items,
        onSubmit: handleSubmit,
        onCancel: handleCancel,
      })
    );

    waitUntilExit().then(() => {
      if (cancelled) {
        resolve(null);
      } else {
        resolve(selectedItems);
      }
    });
  });
}
