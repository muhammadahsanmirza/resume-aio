"use client";

import React from "react";
import { Text, View, Link as PdfLink } from "@react-pdf/renderer";

interface Styles {
  bodyText: any;
  bold: any;
  italic: any;
  linkItem: any;
}

function renderHtmlNode(node: ChildNode, styles: Styles, key: string = "0"): React.ReactNode {
  if (node.nodeType === 3) { // Node.TEXT_NODE
    const text = node.textContent;
    if (!text) return null;
    return <Text key={key}>{text}</Text>;
  }

  if (node.nodeType !== 1) return null; // Node.ELEMENT_NODE
  const el = node as HTMLElement;
  const tag = el.tagName.toLowerCase();

  const children = Array.from(el.childNodes).map((child, i) =>
    renderHtmlNode(child, styles, `${key}-${i}`)
  );

  if (tag === "strong" || tag === "b") {
    return <Text key={key} style={styles.bold}>{children}</Text>;
  }
  if (tag === "em" || tag === "i") {
    return <Text key={key} style={styles.italic}>{children}</Text>;
  }
  if (tag === "u") {
    return <Text key={key} style={{ textDecoration: "underline" }}>{children}</Text>;
  }
  if (tag === "s" || tag === "strike") {
    return <Text key={key} style={{ textDecoration: "line-through" }}>{children}</Text>;
  }
  if (tag === "mark") {
    // React-PDF doesn't support background color on inline Text easily without wrapping,
    // but we can try applying it to the Text node.
    return <Text key={key} style={{ backgroundColor: "#fef08a" }}>{children}</Text>;
  }
  if (tag === "a") {
    return (
      <PdfLink key={key} src={el.getAttribute("href") || ""} style={styles.linkItem}>
        {children}
      </PdfLink>
    );
  }
  if (tag === "p") {
    return (
      <View key={key} style={{ marginBottom: 3 }}>
        <Text>{children}</Text>
      </View>
    );
  }
  if (tag === "h1" || tag === "h2") {
    return (
      <View key={key} style={{ marginBottom: 3, marginTop: 2 }}>
        <Text style={[styles.bold, { fontSize: tag === "h1" ? 14 : 12 }]}>{children}</Text>
      </View>
    );
  }
  if (tag === "ul" || tag === "ol") {
    return (
      <View key={key} style={{ marginBottom: 4, paddingLeft: 8 }}>
        {children}
      </View>
    );
  }
  if (tag === "li") {
    return (
      <View key={key} style={{ flexDirection: "row", marginBottom: 1 }}>
        <Text style={{ width: 10 }}>•</Text>
        <Text style={{ flex: 1 }}>{children}</Text>
      </View>
    );
  }

  // fallback for spans, divs, etc.
  return <Text key={key}>{children}</Text>;
}

export function HtmlToPdf({ html, styles }: { html: string; styles: Styles }) {
  if (!html) return null;
  // Browser only, as it relies on DOMParser
  if (typeof document === "undefined") {
    // SSR fallback: just strip HTML tags
    const stripped = html.replace(/<[^>]*>/g, "").replace(/&nbsp;/g, " ").trim();
    return <Text style={styles.bodyText}>{stripped}</Text>;
  }

  const div = document.createElement("div");
  div.innerHTML = html;

  return (
    <View style={styles.bodyText}>
      {Array.from(div.childNodes).map((node, i) => renderHtmlNode(node, styles, String(i)))}
    </View>
  );
}
