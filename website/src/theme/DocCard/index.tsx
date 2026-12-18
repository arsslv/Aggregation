import React, {type ReactNode} from 'react';
import {
  findFirstSidebarItemLink,
  useDocById,
} from '@docusaurus/plugin-content-docs/client';
import {
  extractLeadingEmoji,
  useDocCardDescriptionCategoryItemsPlural,
} from '@docusaurus/theme-common/internal';
import Layout from '@theme/DocCard/Layout';

import type {Props} from '@theme/DocCard';
import type {
  PropSidebarItemCategory,
  PropSidebarItemLink,
} from '@docusaurus/plugin-content-docs';

type CardItem = PropSidebarItemLink | PropSidebarItemCategory;

function getIconTitleProps(item: CardItem) {
  const {emoji, rest} = extractLeadingEmoji(item.label);
  const customIcon = item.customProps?.icon;

  return {
    // Пустая строка — явное указание не показывать иконку.
    icon: typeof customIcon === 'string' ? customIcon : (emoji ?? ''),
    title: rest.trim(),
  };
}

function CardCategory({item}: {item: PropSidebarItemCategory}): ReactNode {
  const categoryItemsPlural = useDocCardDescriptionCategoryItemsPlural();
  const href = item.href ?? findFirstSidebarItemLink(item);

  if (!href) return null;

  const description =
    item.customProps?.hideDescription === true
      ? undefined
      : (item.description ?? categoryItemsPlural(item.items.length));

  return (
    <Layout
      item={item}
      className={item.className}
      href={href}
      description={description}
      {...getIconTitleProps(item)}
    />
  );
}

function CardLink({item}: {item: PropSidebarItemLink}): ReactNode {
  const doc = useDocById(item.docId ?? undefined);
  const description =
    item.customProps?.hideDescription === true
      ? undefined
      : (item.description ?? doc?.description);

  return (
    <Layout
      item={item}
      className={item.className}
      href={item.href}
      description={description}
      {...getIconTitleProps(item)}
    />
  );
}

export default function DocCard({item}: Props): ReactNode {
  switch (item.type) {
    case 'category':
      return <CardCategory item={item} />;
    case 'link':
      return <CardLink item={item} />;
    default:
      throw new Error(`Unsupported DocCard item: ${JSON.stringify(item)}`);
  }
}