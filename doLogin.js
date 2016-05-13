function doLogin(username, partition, password) {

    //document.body.removeChild(document.body.childNodes[0]);
    var qLogonBox = document.getElementById("pfx-chrome-plugin-quicklogon-box");
    qLogonBox.style.display = "none";

    isc_TextItem_2.setValue(username);
    isc_TextItem_3.setValue(partition);

    try { isc_PasswordItem_1.setValue(password); } catch(err) { }
    try { isc_PasswordItem_2.setValue(password); } catch(err) { }

    isc_ButtonItem_1.handleClick();
}