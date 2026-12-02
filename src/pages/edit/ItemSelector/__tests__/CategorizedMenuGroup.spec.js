import { isEventVisualizationTypeSupported } from '../CategorizedMenuGroup.jsx'

describe('isEventVisualizationTypeSupported', () => {
    test.each(['LINE_LIST', 'PIVOT_TABLE'])('supports %s', (visType) => {
        expect(isEventVisualizationTypeSupported(visType)).toBe(true)
    })

    test('does not support other types', () => {
        expect(isEventVisualizationTypeSupported('COLUMN')).toBe(false)
    })
})
