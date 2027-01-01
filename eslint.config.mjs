import firebaseRulesPlugin from '@firebase/eslint-plugin-security-rules';

export default [
  {
    ignores: ['dist/**/*', 'node_modules/**/*', 'src/**/*', '*.js', 'assets/**/*']
  },
  firebaseRulesPlugin.configs['flat/recommended']
];
