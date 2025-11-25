import webpack from "webpack";

export default {
  module: {
    rules: [
      {
        test: /\.m?js$/, // handle both .js and .mjs
        enforce: 'pre',
        use: ['source-map-loader'],
        exclude: [
          /node_modules\/monaco-editor/,
          /node_modules\/monaco-vim/,
        ],
      },
    ],
  },
  ignoreWarnings: [
    {
      module: /monaco-editor/,
    },
    {
      module: /monaco-vim/,
    },
  ],
};
