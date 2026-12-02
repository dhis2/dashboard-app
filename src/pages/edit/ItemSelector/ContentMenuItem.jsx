import { visTypeIcons } from '@dhis2/analytics'
import i18n from '@dhis2/d2-i18n'
import { MenuItem, colors, IconLaunch16 } from '@dhis2/ui'
import PropTypes from 'prop-types'
import React, { useCallback } from 'react'
import {
    getItemIcon,
    VISUALIZATION,
    EVENT_VISUALIZATION,
} from '../../../modules/itemTypes.js'
import classes from './styles/ContentMenuItem.module.css'

const LaunchLink = ({ url, disabled }) => {
    const handleClick = useCallback(() => {
        window.open(url, '_blank', 'noopener noreferrer')
    }, [url])

    return (
        <button
            onClick={handleClick}
            className={classes.launchLinkButton}
            disabled={disabled}
            aria-label={i18n.t('Open visualization in new tab')}
        >
            <IconLaunch16 />
        </button>
    )
}

LaunchLink.propTypes = {
    disabled: PropTypes.bool,
    url: PropTypes.string,
}

const InsertButton = () => (
    <button className={classes.buttonInsert}>{i18n.t('Insert')}</button>
)

const ContentMenuItem = ({
    type,
    name,
    onInsert,
    url,
    visType,
    disabled = false,
}) => {
    const ItemIcon =
        ([VISUALIZATION, EVENT_VISUALIZATION].includes(type) &&
            visTypeIcons[visType]) ||
        getItemIcon(type)
    const iconColor = disabled ? colors.grey500 : colors.grey600

    return (
        <MenuItem
            ariaLabel={name}
            onClick={onInsert}
            disabled={disabled}
            icon={<ItemIcon color={iconColor} />}
            label={
                <div className={classes.menuItem}>
                    <div className={classes.label}>
                        <span>{name}</span>
                        {url ? (
                            <LaunchLink url={url} disabled={disabled} />
                        ) : null}
                    </div>
                    {!disabled && <InsertButton />}
                </div>
            }
            dataTest={`menu-item-${name}`}
        />
    )
}

ContentMenuItem.propTypes = {
    disabled: PropTypes.bool,
    name: PropTypes.string,
    type: PropTypes.string,
    url: PropTypes.string,
    visType: PropTypes.string,
    onInsert: PropTypes.func,
}

export default ContentMenuItem
