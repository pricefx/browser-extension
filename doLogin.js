function doLogin(username, partition, password, colour) {

    if (partition == "*"){
      partition = prompt("Please enter partition name", "");
    }

    //document.body.removeChild(document.body.childNodes[0]);
    var qLogonBox = document.getElementById("pfx-chrome-plugin-quicklogon-box");
    qLogonBox.style.display = "none";

    isc_TextItem_2.setValue(username);
    isc_TextItem_3.setValue(partition);

    try { isc_PasswordItem_1.setValue(password); } catch(err) { }
    try { isc_PasswordItem_2.setValue(password); } catch(err) { }

    isc_ButtonItem_1.handleClick();

    setTimeout(function(){
        var y = document.getElementsByClassName("pfx-mainNav");
        if (colour != null)
            for (i = 0; i < y.length; i++)
                y[i].style.backgroundColor = colour;
    }, 5000);

}
