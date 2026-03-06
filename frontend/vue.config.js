const { defineConfig } = require ('@vue/cli-service')

module.exports = defineConfig ({
    transpileDependencies: true,
    publicPath:  process.env.NODE_ENV === 'production' 
    ? process.env.PUBLIC_HTML_PRODUCTION || ""
    : process.env.PUBLIC_HTML || ""

  })