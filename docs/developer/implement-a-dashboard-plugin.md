---
sidebar_label: Implementing a plugin
title: Implementing a Dashboard plugin
description: Learn how to implement a plugin for the DHIS2 Dashboard app.
id: implement-a-dashboard-plugin
---

Implementing a dashboard plugin is very similar to implementing a regular DHIS2 custom app, with a few differences in how you configure it to work with the DHIS2 Dashboard app. These are outlined in the steps below.

Here's an example of a dashboard plugin implemented following this documentation.

![Climate data dashboard plugin](./resources/dashboard-plugin-example.png)

## Step 1: Create a DHIS2 custom app

To create a DHIS2 custom app, you can use the D2 CLI to simplify several aspects of maintaining a custom app, including setting up a new project, building the app, and deploying it to your DHIS2 instance.

Please read the documentation on the [D2 CLI](/docs/quickstart/quickstart-web) to learn more about how to use it.

The quickest way to start is the plugin template of [create-app](/docs/cli/create-app). It sets up the plugin entry point and `pluginType` described in Step 2, TypeScript types for the props described in Step 3, and a local harness that renders the plugin with mocked props:

```sh
pnpm create @dhis2/app my-dashboard-plugin --template plugin --pluginType dashboard
```

## Step 2: Add a plugin entry point

To make your custom app a dashboard plugin, set the `pluginType` property to `"DASHBOARD"` and add a `plugin` property to the `entryPoints` property containing the path to the Plugin entry point file. The Dashboard item selector lists only plugins with the `DASHBOARD` type. Plugins without a `pluginType` are also listed, for historical reasons, but you should still set it.

Below is an example of a `d2.config.js` file configured with a Dashboard plugin.

```js
module.exports = {
    type: 'app',
    name: 'Dashboard Plugin',

    // highlight-start
    pluginType: 'DASHBOARD',
    // highlight-end

    entryPoints: {
        app: './src/App.tsx',
        // highlight-start
        plugin: './src/Plugin.tsx',
        // highlight-end
    },
}
```

:::tip
Note that an `app` entry point is not required if a `plugin` entry point is defined. Without an `app` entry point, the dashboard item has no "Open in app" link.
:::

## Step 3: Implement your plugin

Implement your plugin using React components, just as you would implement a regular DHIS2 custom app.

The dashboard plugin does not need any integration with the Dashboard app in order to work. However, the new plugin framework adds two-way communication between the Dashboard app and the plugin that enables an enhanced user experience. This is done via properties that the Dashboard app provides to the plugin:

-   **dashboardItemId**: each dashboard item has an unique id; this can be used to store different configurations of the plugin and allow multiple instances of the plugin in the same dashboard
-   **dashboardItemFilters**: an object with the global filters applied to the dashboard (organisation unit, period, other dimensions). It is always an empty object (`{}`) while the dashboard is in `edit` or `new` mode:

```ts
{
    ou: [{
        id: "OI0BQUurVFS",
        name: "Bumban MCHP",
        path: "/ImspTQPwCqd/fdc6uOvgoji/fwH9ipvXde9/OI0BQUurVFS"
    }],
    pe: [{
        id: "THIS_MONTH",
        name: "This month"
    }],
    uIuxlbV1vRT: [{
        id: "nlX2VoouN63",
        name: "Eastern Area"
    }]
}
```

-   **dashboardMode**: one of `view`, `edit`, `new` (editing a dashboard that hasn't been saved yet), `print` or `print-layout`; it can be used, for example, for showing the configuration interface when in `edit` or `new` mode and the content when in view mode
-   **setDashboardItemDetails**: a callback function the plugin can call to pass a custom title, a URL, and a callback function named `onRemove`, which is called when the dashboard item containing the plugin is removed from the dashboard. It is not necessary to set all the properties if only one or two of them are needed:

```ts
setDashboardItemDetails({
    itemTitle: 'Custom title',
    appUrl: '#/path/to/some/page',
    onRemove: () => cleanup(),
})
```

`appUrl` is appended to the launch URL of the app (for example `https://your.dhis2/instance/api/apps/custom-app/index.html`) to build the "Open in app" link. The link is recomputed every time `setDashboardItemDetails` is called, so calling it without `appUrl` resets the link to the app's launch URL.

-   **cacheId**: a string combining the dashboard id and the dashboard item id (`<dashboardId>-<itemId>`), which can be used as a cache key
-   **isParentCached**: `true` when the dashboard containing the item has been made available offline

The `onRemove` callback does not block the Dashboard app from removing a dashboard item, regardless of the outcome.
Its purpose is to trigger the plugin's own internal clean up, for example when a plugin stores configurations by dashboard item id and wants to delete them when dashboard items are removed.

### Using the props from the Dashboard

The props from the Dashboard app are passed as React props to the component that's exported from the file specified by the `plugin` entry point in `d2.config.js`:

```tsx title="src/Plugin.tsx"
type DashboardFilterItem = { id: string; name: string; path?: string }

type DashboardPluginProps = {
    dashboardItemId: string
    dashboardItemFilters: Record<string, DashboardFilterItem[]>
    dashboardMode: 'view' | 'edit' | 'new' | 'print' | 'print-layout'
    setDashboardItemDetails: (details: {
        itemTitle?: string
        appUrl?: string
        onRemove?: () => void
    }) => void
    cacheId: string
    isParentCached: boolean
}

const DashboardPlugin = ({
    dashboardItemId,
    dashboardItemFilters,
    dashboardMode,
    setDashboardItemDetails,
}: DashboardPluginProps) => {
    // Your plugin components here...
}
export default DashboardPlugin
```

No package exports these types, so define them in your project.

## Step 4: Build and deploy your plugin

After you have implemented your plugin, you need to build and deploy it to your DHIS2 instance.

To build your plugin, you can use the provided build script from `d2-app-scripts`.

Run `yarn build` or (`yarn d2-app-scripts build`) to build a production version of your plugin.

After building your plugin, you can deploy it to your DHIS2 instance.
You can do this by uploading the ZIP file to the _App management_ app in your DHIS2 instance, using the [`@dhis2/cli-app-scripts` deploy command](/docs/app-platform/scripts/deploy), or publishing it to the App Hub.

## Step 5: Using the plugin in Dashboard app

Once deployed, the plugin should appear listed under the Apps section in the Dashboard item selector (`edit` mode), and can be [added to a dashboard](https://docs.dhis2.org/en/use/user-guides/dhis-core-version-master/analysing-data/dashboards.html#adding-items-to-the-dashboard) like any other item.
