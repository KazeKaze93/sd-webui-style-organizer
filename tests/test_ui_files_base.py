"""Where the grid's page looks for its built files."""
import pytest

from stylegrid import routes


@pytest.mark.parametrize("folder", ["sd-webui-style-organizer", "my grid"])
def test_ui_files_are_found_wherever_the_extension_lies(tmp_path, monkeypatch, folder):
    host, data = tmp_path / "webui", tmp_path / "data"
    host.mkdir()
    monkeypatch.chdir(host)

    def page_of(root):
        ext = root / "extensions" / folder
        (ext / "ui" / "dist").mkdir(parents=True)
        (ext / "ui" / "dist" / "index.html").write_text('<head><script src="./assets/index.js"></script></head>', encoding="utf-8")
        monkeypatch.setattr(routes, "__file__", str(ext / "stylegrid" / "routes.py"))
        return routes._get_ui_html()

    name = folder.replace(" ", "%20")
    # --data-dir: the extensions lie outside the WebUI's own folder.
    whole = data.as_posix().replace(" ", "%20")
    assert f'"/file={whole}/extensions/{name}/ui/dist/assets/index.js?v=' in page_of(data)
    # The usual place: by the path from the WebUI's folder, under the name the folder really has.
    assert f'"/file=extensions/{name}/ui/dist/assets/index.js?v=' in page_of(host)
