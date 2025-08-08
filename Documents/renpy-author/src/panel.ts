
import * as vscode from 'vscode';

export class AuthorPanel {
  public static currentPanel: AuthorPanel | undefined;
  private readonly _panel: vscode.WebviewPanel;
  private _disposables: vscode.Disposable[] = [];

  static createOrShow(extUri: vscode.Uri, root: vscode.Uri) {
    const column = vscode.ViewColumn.Beside;
    if (AuthorPanel.currentPanel) {
      AuthorPanel.currentPanel._panel.reveal(column);
      return;
    }
    const panel = vscode.window.createWebviewPanel(
      'renpyAuthorPanel',
      'Ren\'Py Author',
      column,
      { enableScripts: true }
    );
    AuthorPanel.currentPanel = new AuthorPanel(panel, extUri, root);
  }

  private constructor(panel: vscode.WebviewPanel, extUri: vscode.Uri, root: vscode.Uri) {
    this._panel = panel;
    this._panel.webview.html = this.getHtml();
    this._panel.onDidDispose(() => this.dispose(), null, this._disposables);

    this._panel.webview.onDidReceiveMessage(async (msg) => {
      const map: any = {
        'character': { file: '20_characters.rpy', text: (d:any) => `define ${d.var} = Character(\"${d.name}\")` },
        'image': { file: '10_images.rpy', text: (d:any) => `image ${d.tag} = \"${d.path}\"` },
        'variable': { file: '00_vars.rpy', text: (d:any) => `default ${d.name} = ${d.value}` },
        'dialogue': { file: '40_labels_main.rpy', text: (d:any) => (d.who ? `${d.who} \"${d.line}\"` : `\"${d.line}\"`) },
        'label': { file: '40_labels_main.rpy', text: (d:any) => `label ${d.name}:` },
      };
      const spec = map[msg.kind];
      if (!spec) { return; }
      const target = vscode.Uri.joinPath(vscode.workspace.workspaceFolders![0].uri, spec.file);
      const exists = await vscode.workspace.fs.stat(target).then(() => true, () => false);
      const content = exists ? await vscode.workspace.fs.readFile(target) : Buffer.from('');
      const updated = Buffer.concat([content, Buffer.from('\n' + spec.text(msg) + '\n')]);
      await vscode.workspace.fs.writeFile(target, updated);
      vscode.window.showInformationMessage(`Updated ${spec.file}`);
    });
  }

  dispose() {
    AuthorPanel.currentPanel = undefined;
    this._panel.dispose();
    while (this._disposables.length) {
      const x = this._disposables.pop();
      if (x) { x.dispose(); }
    }
  }

  private getHtml() {
    return `
    <!doctype html>
    <html><body style="font-family: ui-sans-serif, system-ui; padding: 12px;">
      <h2>Ren'Py Author</h2>
      <p>Quickly append to your structured files. This is a minimal MVP.</p>

      <section>
        <h3>Add Dialogue</h3>
        <input id="dlgWho" placeholder="Speaker (blank = narrator)" />
        <input id="dlgLine" placeholder="Line" style="width: 60%" />
        <button onclick="send('dialogue',{ who: val('dlgWho'), line: val('dlgLine') })">Add</button>
      </section>

      <section>
        <h3>New Label</h3>
        <input id="lbl" placeholder="label name (e.g. day1_morning)" />
        <button onclick="send('label',{ name: val('lbl') })">Create Label</button>
      </section>

      <section>
        <h3>Add Character</h3>
        <input id="chVar" placeholder="var (e.g. e)" />
        <input id="chName" placeholder="Display name" />
        <button onclick="send('character',{ var: val('chVar'), name: val('chName') })">Add Character</button>
      </section>

      <section>
        <h3>Add Image</h3>
        <input id="imgTag" placeholder="tag (e.g. eileen happy)" />
        <input id="imgPath" placeholder="path (e.g. images/eileen_happy.png)" style="width: 60%"/>
        <button onclick="send('image',{ tag: val('imgTag'), path: val('imgPath') })">Add Image</button>
      </section>

      <section>
        <h3>Add Variable</h3>
        <input id="varName" placeholder="name (e.g. day)" />
        <input id="varVal" placeholder='value (e.g. 1 or "morning")' />
        <button onclick="send('variable',{ name: val('varName'), value: val('varVal') })">Add Variable</button>
      </section>

      <script>
      const vscode = acquireVsCodeApi();
      const val = id => document.getElementById(id).value;
      function send(kind, payload) {
        vscode.postMessage({ kind, ...payload });
      }
      </script>
    </body></html>`;
  }
}
