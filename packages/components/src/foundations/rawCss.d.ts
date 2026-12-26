/** A stylesheet read as text, which Storybook's Vite does for the checks that add one to the page. */
declare module "*.css?raw" {
  const css: string;
  export default css;
}
