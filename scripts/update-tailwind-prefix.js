/*
For cleaning up tailwind classes file
* FIND: \"(.*)\s\/\s\.(.*)\*.*
* REPLACE: "$1", "$2",
* */

const fs = require("fs");
const path = require("path");

const prefix = "pbx-";

const fileTypes = ["ts", "tsx", "html", "css"];
const ignoreFolders = ["node_modules", ".github", ".git", "dist", "public", ".plasmo", "assets", "build"];


const root = path.resolve(__dirname, "../frontend");
const allTailwindClasses = JSON.parse(fs.readFileSync("./all-tailwind-classes.json", "utf8"))
const tailwindClasses = [...new Set(allTailwindClasses)];

// get tailwind config file
const tailwindConfig = fs.readFileSync(path.resolve(root, "tailwind.config.js"), "utf8");

// overwrite prefix in tailwind config file
const newTailwindConfig = tailwindConfig.replace(/prefix: ".*"/, `prefix: "${prefix}"`);
fs.writeFileSync(path.resolve(root, "tailwind.config.js"), newTailwindConfig, "utf8");


// recursively read all files in the folder
const readFiles = (dir, fileTypes, ignoreFolders) => {
    const files = fs.readdirSync(dir);
    let fileList = [];
    files.forEach(file => {
        const filePath = path.join(dir, file);
        const isDirectory = fs.statSync(filePath).isDirectory();
        if (isDirectory && !ignoreFolders.includes(file)) {
            fileList = [...fileList, ...readFiles(filePath, fileTypes, ignoreFolders)];
        } else if (!isDirectory && fileTypes.some(type => file.endsWith(type))) {
            fileList.push(filePath);
        }
    });
    return fileList;
};

const applyPrefix = (source) => {
    const escapeRegExp = (s) => s.replace(/[-/\\^$*+?.()|[\]{}]/g, '\\$&');

    // if file contains extendTailwindMerge prefix specification, overwrite it
    source = source.replace(new RegExp(
            `(extendTailwindMerge.*prefix:\\s\").*\"`,
            "g"
        ),
        `$1${(prefix)}"`
    );

    tailwindClasses.forEach((cls) => {
        source = source.replace(
            new RegExp(
                `([\`"':\\s!])(?!${prefix})(-?${escapeRegExp(cls)})(?![-/])`,
                'g',
            ),
            `$1${prefix}$2`,
        );
    });

    // undo prefixing of pseudo classes eg. hover:pbx-bg-white
    source = source.replace(
        new RegExp(
            `${prefix}(\\w*):`,
            'g'
        ),
        `$1:`
    )

    // undo prefixing of js functions
    source = source.replace(
        new RegExp(
            `function ${prefix}`,
            'g'
        ),
        `function `
    )

    // undo prefixing where the match is the only thing in the line
    source = source.replace(
        new RegExp(
            `${prefix}(\\w*)[\\r\\n$]`,
            'g'
        ),
        `$1`
    )

    // undo a specific nuanced case in navbar-config.tsx
    source = source.replace(
        new RegExp(
            `${prefix}(\\w*[\\s\r\n]*})`,
            'g'
        ),
        `$1`
    )

    // undo double-dash after prefix
    source = source.replace(
        new RegExp(
            `${prefix}--`,
            'g'
        ),
        `${prefix}-`
    )

    // undo prefixing of manual element style setting
    source = source.replace(new RegExp(
        `(style\.\\w+\\s=\\s")${prefix}`,
        "g"
    ), `$1`)

    return source
}


const files = readFiles(root, fileTypes, ignoreFolders);


files.forEach(file => {
    const data = fs.readFileSync(file, "utf8");
    const newData = applyPrefix(data)
    fs.writeFileSync(file, newData, "utf8");
});
