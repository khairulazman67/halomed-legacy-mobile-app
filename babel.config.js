module.exports = function (api) {
    api.cache(false);
    return {
        presets: ['babel-preset-expo'],
        env: {
            production: {
                plugins: ['react-native-paper/babel'],
            },
        },
        plugins: [
            [
                'module-resolver',
                {
                    root: ['./'], // Root of your project
                    alias: {
                        '@': './', // '@' now points to the project root
                    },
                },
            ],
        ],
    };
};
