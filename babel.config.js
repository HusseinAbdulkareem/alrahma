// نحدد babel-preset-expo من نسخة expo المثبتة داخل المشروع، حتى لا ينلقط preset قديم من مجلد أعلى
const expoPreset = require.resolve("babel-preset-expo", {
  paths: [require.resolve("expo/package.json")],
});

module.exports = function (api) {
  api.cache(true);
  return {
    presets: [[expoPreset, { jsxImportSource: "nativewind" }], "nativewind/babel"],
  };
};
