// const { fontFamily } = require("tailwindcss/defaultTheme")
const defaultConfig = require('./tailwind.config');

/** @type {import('tailwindcss').Config} */
module.exports = {
    ...defaultConfig,
    corePlugins: {
        preflight: false
    },
}
