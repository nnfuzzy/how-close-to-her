/** Turns a web page into plain text, the same way everywhere in this project. */
export const plain = (html: string): string =>
  html
    .replace(/<(script|style|svg|noscript)[\s\S]*?<\/\1>/gi, " ")
    .replace(/<[^>]+>/g, " ")
    .replace(/&nbsp;|\u00a0/g, " ")
    .replace(/&amp;/g, "&")
    .replace(/&quot;|[\u201c\u201d]/g, '"')
    .replace(/&#x27;|&#39;|&rsquo;|[\u2018\u2019]/g, "'")
    .replace(/\s+/g, " ")
    .trim();

/** For comparing: lower case, on top of `plain`. */
export const key = (text: string): string => plain(text).toLowerCase();
