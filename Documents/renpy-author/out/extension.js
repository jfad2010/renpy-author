"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.activate = activate;
exports.deactivate = deactivate;
const vscode = require("vscode");
const panel_1 = require("./panel");
function activate(context) {
    const getWorkspaceFolder = () => {
        const folders = vscode.workspace.workspaceFolders;
        if (!folders || folders.length === 0) {
            vscode.window.showErrorMessage('Open your Ren\'Py project folder first.');
            return null;
        }
        return folders[0].uri;
    };
    const appendLine = async (file, text) => {
        try {
            const exists = await vscode.workspace.fs.stat(file).then(() => true, () => false);
            let content = Buffer.from('');
            if (exists) {
                content = await vscode.workspace.fs.readFile(file);
            }
            const newContent = Buffer.concat([content, Buffer.from('\n' + text + '\n')]);
            await vscode.workspace.fs.writeFile(file, newContent);
            vscode.window.showInformationMessage(`Updated ${file.fsPath}`);
        }
        catch (e) {
            vscode.window.showErrorMessage('Failed to write: ' + e.message);
        }
    };
    const mapFile = (kind) => {
        // crude mapping; adjust to your filenames
        switch (kind) {
            case 'vars': return '00_vars.rpy';
            case 'images': return '10_images.rpy';
            case 'locations': return '12_locations.rpy';
            case 'quests': return '15_quests.rpy';
            case 'inventory': return '16_Inventory.rpy';
            case 'characters': return '20_characters.rpy';
            case 'schedules': return '25_schedules.rpy';
            case 'screens': return '30_screens.rpy';
            case 'labels': return '40_labels_main.rpy';
            default: return '40_labels_main.rpy';
        }
    };
    context.subscriptions.push(vscode.commands.registerCommand('renpyAuthor.openPanel', () => {
        const root = getWorkspaceFolder();
        if (!root) {
            return;
        }
        panel_1.AuthorPanel.createOrShow(context.extensionUri, root);
    }));
    context.subscriptions.push(vscode.commands.registerCommand('renpyAuthor.insertDialogue', async () => {
        const root = getWorkspaceFolder();
        if (!root) {
            return;
        }
        const who = await vscode.window.showInputBox({ prompt: 'Speaker (leave blank for narrator)' });
        if (who === undefined) {
            return;
        }
        const line = await vscode.window.showInputBox({ prompt: 'What do they say?' });
        if (!line) {
            return;
        }
        const target = vscode.Uri.joinPath(root, mapFile('labels'));
        const text = who ? `${who} \"${line}\"` : `\"${line}\"`;
        appendLine(target, text);
    }));
    context.subscriptions.push(vscode.commands.registerCommand('renpyAuthor.addCharacter', async () => {
        const root = getWorkspaceFolder();
        if (!root) {
            return;
        }
        const name = await vscode.window.showInputBox({ prompt: 'Character short name (variable e.g. e)' });
        if (!name) {
            return;
        }
        const display = await vscode.window.showInputBox({ prompt: 'Character display name (e.g. Eileen)' });
        if (!display) {
            return;
        }
        const color = await vscode.window.showInputBox({ prompt: 'Text color (hex, optional)', value: '#c8ffc8' });
        const text = `define ${name} = Character(\"${display}\", color=\"${color || '#c8ffc8'}\")`;
        const target = vscode.Uri.joinPath(root, mapFile('characters'));
        appendLine(target, text);
    }));
    context.subscriptions.push(vscode.commands.registerCommand('renpyAuthor.addImage', async () => {
        const root = getWorkspaceFolder();
        if (!root) {
            return;
        }
        const tag = await vscode.window.showInputBox({ prompt: 'Image tag (e.g. eileen happy)' });
        if (!tag) {
            return;
        }
        const file = await vscode.window.showInputBox({ prompt: 'Filename or path (e.g. images/eileen_happy.png)' });
        if (!file) {
            return;
        }
        const text = `image ${tag} = \"${file}\"`;
        const target = vscode.Uri.joinPath(root, mapFile('images'));
        appendLine(target, text);
    }));
    context.subscriptions.push(vscode.commands.registerCommand('renpyAuthor.addVariable', async () => {
        const root = getWorkspaceFolder();
        if (!root) {
            return;
        }
        const name = await vscode.window.showInputBox({ prompt: 'Variable name (e.g. day)' });
        if (!name) {
            return;
        }
        const value = await vscode.window.showInputBox({ prompt: 'Initial value (e.g. 1 or \"morning\")' });
        if (value === undefined) {
            return;
        }
        const text = `default ${name} = ${value}`;
        const target = vscode.Uri.joinPath(root, mapFile('vars'));
        appendLine(target, text);
    }));
    // Basic diagnostics to catch a few common mistakes
    const diagCollection = vscode.languages.createDiagnosticCollection('renpy');
    context.subscriptions.push(diagCollection);
    const checkDoc = (doc) => {
        if (!doc.fileName.endsWith('.rpy'))
            return;
        const diags = [];
        const text = doc.getText();
        const lines = text.split(/\n/);
        for (let i = 0; i < lines.length; i++) {
            const L = lines[i];
            if (L.includes('“') || L.includes('”')) {
                const range = new vscode.Range(new vscode.Position(i, 0), new vscode.Position(i, L.length));
                diags.push(new vscode.Diagnostic(range, 'Smart quotes detected. Use straight quotes " in Ren\'Py.', vscode.DiagnosticSeverity.Warning));
            }
            if (/^\s*label\s+/.test(L) && !L.trim().endsWith(':')) {
                const range = new vscode.Range(new vscode.Position(i, 0), new vscode.Position(i, L.length));
                diags.push(new vscode.Diagnostic(range, 'Label must end with a colon.', vscode.DiagnosticSeverity.Error));
            }
        }
        diagCollection.set(doc.uri, diags);
    };
    vscode.workspace.onDidOpenTextDocument(checkDoc, null, context.subscriptions);
    vscode.workspace.onDidChangeTextDocument(e => checkDoc(e.document), null, context.subscriptions);
    if (vscode.window.activeTextEditor)
        checkDoc(vscode.window.activeTextEditor.document);
}
function deactivate() { }
//# sourceMappingURL=extension.js.map