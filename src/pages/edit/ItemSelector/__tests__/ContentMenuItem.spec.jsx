import { fireEvent, render } from '@testing-library/react'
import React from 'react'
import ContentMenuItem from '../ContentMenuItem.jsx'

test('ContentMenuItem has a LaunchLink when url is provided', () => {
    const props = {
        name: 'Rainbow Dash',
        type: 'pony',
        url: 'http://ponies-r-us.com',
        visType: 'BAR',
        onInsert: jest.fn(),
    }

    const { queryByLabelText } = render(<ContentMenuItem {...props} />)

    expect(queryByLabelText('Open visualization in new tab')).toBeTruthy()
})

test('does not have LaunchLink if no url provided', () => {
    const props = {
        name: 'Fancy chart',
        type: 'VISUALIZATION',
        url: '',
        visType: 'BAR',
        onInsert: jest.fn(),
    }
    const { queryByLabelText } = render(<ContentMenuItem {...props} />)

    expect(queryByLabelText('Open visualization in new tab')).toBeNull()
})

test('enabled item has an Insert button and inserts on click', () => {
    const onInsert = jest.fn()
    const props = {
        name: 'Line list',
        type: 'EVENT_VISUALIZATION',
        url: 'http://ponies-r-us.com',
        visType: 'LINE_LIST',
        onInsert,
    }
    const { getByText } = render(<ContentMenuItem {...props} />)

    fireEvent.click(getByText('Insert'))

    expect(onInsert).toHaveBeenCalledTimes(1)
})

test('disabled item has no Insert button, a disabled LaunchLink and does not insert on click', () => {
    const onInsert = jest.fn()
    const openSpy = jest.spyOn(window, 'open').mockImplementation(() => {})
    const props = {
        name: 'Event pivot table',
        type: 'EVENT_VISUALIZATION',
        url: 'http://ponies-r-us.com',
        visType: 'PIVOT_TABLE',
        disabled: true,
        onInsert,
    }
    const { queryByText, getByText, getByLabelText } = render(
        <ContentMenuItem {...props} />
    )

    expect(queryByText('Insert')).toBeNull()

    const launchLink = getByLabelText('Open visualization in new tab')
    expect(launchLink).toBeDisabled()

    fireEvent.click(launchLink)
    fireEvent.click(getByText('Event pivot table'))

    expect(openSpy).not.toHaveBeenCalled()
    expect(onInsert).not.toHaveBeenCalled()

    openSpy.mockRestore()
})
