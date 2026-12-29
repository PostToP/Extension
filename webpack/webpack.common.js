const _webpack = require("webpack");
const path = require("path");
const CopyPlugin = require("copy-webpack-plugin");
const srcDir = path.join(__dirname, "..", "src");
const MiniCssExtractPlugin = require("mini-css-extract-plugin");
const {targets, buildManifest} = require("./manifest");

module.exports = (_env, argv) => targets.map(target => config(target, argv.mode === "production"));

function config(target, isProduction) {
  return {
    name: target,
    entry: {
      background: path.join(srcDir, "background/index.ts"),
      content_script: path.join(srcDir, "script/index.ts"),
      popup: path.join(srcDir, "popup/index.tsx"),
      settings: path.join(srcDir, "settings/index.tsx"),
    },
    output: {
      path: path.join(__dirname, "../dist", target, "js"),
      filename: "[name].js",
      clean: true,
      allowOutside: [path.join(__dirname, "../dist", target)],
    },
    mode: isProduction ? "production" : "development",
    devtool: isProduction ? false : "inline-source-map",

    optimization: {
      splitChunks: !isProduction
        ? false
        : {
            chunks(chunk) {
              return chunk.name !== "background";
            },
            // Only preact is split out: the HTML pages load popup.css and settings.css by name, so the CSS both
            // entries import must not move into a shared chunk no page links
            cacheGroups: {
              default: false,
              defaultVendors: false,
              preact: {
                test: /[\\/]node_modules[\\/]preact/,
                name: "preact",
                chunks: "all",
                enforce: true,
              },
            },
          },
      minimize: isProduction,
    },
    module: {
      rules: [
        {
          test: /\.tsx?$/,
          exclude: /node_modules/,
          use: [
            {
              loader: "ts-loader",
              options: {
                configFile: path.resolve(__dirname, "../tsconfig.json"),
                compilerOptions: {
                  jsx: "react-jsx",
                  jsxImportSource: "preact",
                },
                transpileOnly: true,
              },
            },
          ],
        },
        {
          test: /\.css$/i,
          use: [MiniCssExtractPlugin.loader, "css-loader", "postcss-loader"],
          exclude: /node_modules/,
        },
      ],
    },
    resolve: {
      extensions: [".ts", ".tsx", ".js"],
      alias: {
        react: "preact/compat",
        "react-dom": "preact/compat",
        "react/jsx-runtime": "preact/jsx-runtime",
      },
    },
    plugins: [
      new MiniCssExtractPlugin({
        filename: "[name].css",
      }),
      new CopyPlugin({
        patterns: [
          {from: ".", to: "../", context: "public", globOptions: {ignore: ["**/manifest.json"]}},
          {
            from: "manifest.json",
            to: "../manifest.json",
            context: "public",
            transform: content => buildManifest(content, target),
          },
        ],
        options: {},
      }),
    ],
  };
}
