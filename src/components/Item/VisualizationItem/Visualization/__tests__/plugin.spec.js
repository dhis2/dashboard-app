import {
    APP,
    CHART,
    EVENT_CHART,
    EVENT_REPORT,
    EVENT_VISUALIZATION,
    MAP,
    REPORT_TABLE,
    VISUALIZATION,
} from '../../../../../modules/itemTypes.js'
import { loadExternalScript } from '../loadExternalScript.js'
import { getPluginLaunchUrl, hasPluginAccess, load } from '../plugin.js'

jest.mock('../loadExternalScript.js', () => ({
    loadExternalScript: jest.fn(),
}))

describe('hasPluginAccess', () => {
    test.each([CHART, REPORT_TABLE, VISUALIZATION])(
        'denies access to %s without the Data Visualizer authority',
        (type) => {
            expect(hasPluginAccess(type, ['M_dhis-web-maps'])).toBe(false)
        }
    )

    test.each([CHART, REPORT_TABLE, VISUALIZATION])(
        'grants access to %s with the Data Visualizer authority',
        (type) => {
            expect(hasPluginAccess(type, ['M_dhis-web-data-visualizer'])).toBe(
                true
            )
        }
    )

    test('denies access to MAP without the Maps authority', () => {
        expect(hasPluginAccess(MAP, ['M_dhis-web-data-visualizer'])).toBe(false)
    })

    test('grants access to MAP with the Maps authority', () => {
        expect(hasPluginAccess(MAP, ['M_dhis-web-maps'])).toBe(true)
    })

    test.each([
        [EVENT_REPORT, 'M_dhis-web-event-reports'],
        [EVENT_CHART, 'M_dhis-web-event-visualizer'],
    ])('checks the app authority for %s', (type, authority) => {
        expect(hasPluginAccess(type, [authority])).toBe(true)
        expect(hasPluginAccess(type, ['M_dhis-web-data-visualizer'])).toBe(
            false
        )
    })

    test.each([VISUALIZATION, MAP, EVENT_REPORT])(
        'grants access to %s with the ALL authority',
        (type) => {
            expect(hasPluginAccess(type, ['ALL'])).toBe(true)
        }
    )

    test.each([VISUALIZATION, MAP])(
        'grants access to %s with the app management authority',
        (type) => {
            expect(hasPluginAccess(type, ['M_dhis-web-app-management'])).toBe(
                true
            )
        }
    )

    test('denies access when authorities are missing', () => {
        expect(hasPluginAccess(VISUALIZATION)).toBe(false)
    })

    test.each([
        [EVENT_VISUALIZATION, 'M_linelisting'],
        [EVENT_VISUALIZATION, 'M_dhis-web-line-listing'],
    ])('grants access to %s with the %s authority', (type, authority) => {
        expect(hasPluginAccess(type, [authority])).toBe(true)
        expect(hasPluginAccess(type, ['M_dhis-web-data-visualizer'])).toBe(
            false
        )
    })

    test('does not check authorities for APP', () => {
        expect(hasPluginAccess(APP, [])).toBe(true)
    })
})

describe('getPluginLaunchUrl', () => {
    const baseUrl = 'https://dhis2.test'

    test.each([EVENT_REPORT, EVENT_CHART, VISUALIZATION, MAP])(
        'does not throw for %s when apps is not passed',
        (type) => {
            expect(() =>
                getPluginLaunchUrl(type, undefined, baseUrl)
            ).not.toThrow()
        }
    )

    test('falls back to the bundled path when apps is not passed', () => {
        expect(getPluginLaunchUrl(VISUALIZATION, undefined, baseUrl)).toBe(
            `${baseUrl}/dhis-web-data-visualizer/plugin.html`
        )
    })

    test('uses the installed app plugin url when available', () => {
        const apps = [
            {
                key: 'data-visualizer',
                pluginLaunchUrl: `${baseUrl}/api/apps/data-visualizer/plugin.html`,
            },
        ]

        expect(getPluginLaunchUrl(VISUALIZATION, apps, baseUrl)).toBe(
            `${baseUrl}/api/apps/data-visualizer/plugin.html`
        )
    })
})

describe('load', () => {
    const baseUrl = 'https://dhis2.test'

    afterEach(() => {
        delete global.eventReportPlugin
        delete global.eventChartPlugin
        jest.clearAllMocks()
    })

    test.each([
        [
            EVENT_REPORT,
            'eventReportPlugin',
            '/dhis-web-event-reports/eventreport.js',
        ],
        [
            EVENT_CHART,
            'eventChartPlugin',
            '/dhis-web-event-visualizer/eventchart.js',
        ],
    ])(
        'loads the %s plugin script and calls the plugin',
        async (type, globalName, scriptPath) => {
            const mockPlugin = { load: jest.fn() }

            // the plugin script defines the global when it is evaluated
            loadExternalScript.mockImplementation((src) =>
                Promise.resolve().then(() => {
                    if (src.endsWith(scriptPath)) {
                        global[globalName] = mockPlugin
                    }
                })
            )

            await load(
                { id: 'rainbow', type },
                { id: 'rainbowVis' },
                { credentials: { baseUrl } }
            )

            expect(loadExternalScript.mock.calls.map(([src]) => src)).toContain(
                `${baseUrl}${scriptPath}`
            )
            expect(mockPlugin.load).toHaveBeenCalledWith(
                expect.objectContaining({
                    id: 'rainbowVis',
                    el: 'item-rainbow',
                })
            )
        }
    )
})
