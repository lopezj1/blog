import { QuartzComponent, QuartzComponentConstructor, QuartzComponentProps } from "./types"

// Renders the wrapped component only on the landing page (slug "index").
export default ((component?: QuartzComponent) => {
  if (component) {
    const Component = component
    const HomeOnly: QuartzComponent = (props: QuartzComponentProps) => {
      return props.fileData.slug === "index" ? <Component {...props} /> : <></>
    }

    HomeOnly.displayName = component.displayName
    HomeOnly.afterDOMLoaded = component?.afterDOMLoaded
    HomeOnly.beforeDOMLoaded = component?.beforeDOMLoaded
    HomeOnly.css = component?.css
    return HomeOnly
  } else {
    return () => <></>
  }
}) satisfies QuartzComponentConstructor
