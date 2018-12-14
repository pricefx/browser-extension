function doLogin(username, partition, password, colour) {
    var classicUI = window.location.hash !== '#/login';

    if (partition == "*"){
      partition = prompt("Please enter partition name", "");
    }

    //document.body.removeChild(document.body.childNodes[0]);
    var qLogonBox = document.getElementById("pfx-chrome-plugin-quicklogon-box");
    qLogonBox.style.display = "none";

    if (classicUI){
        document.getElementsByName("username")[0].value = username;
        document.getElementsByName("partition")[0].value = partition;

        try { document.getElementsByName("password")[0].value=password; } catch(err) { }
        
        //TODO: button click, not working
        //isc_ButtonItem_1.handleClick();

        setTimeout(function(){
            var y = document.getElementsByClassName("pfx-mainNav");
            if (colour != null)
                for (i = 0; i < y.length; i++)
                    y[i].style.backgroundColor = colour;
        }, 5000);
    } else{
        var setValue = function (id, value) {
            // document.getElementById(id).value = value; // does not work in ember
            var elem = $('#' + id)
            elem.val(value);
            elem.trigger('change');
        }
        setValue('pfxui-login__username-input', username);
        setValue('pfxui-login__partition-input', partition);
        setValue('pfxui-login__password-input', password);
        $('#pfxui-login__submit-button').click();

        if (colour != null) {
            setTimeout(function(){
                var div = document.createElement("div");
                div.id = "pfx-environment-indication";
                div.style.position = "absolute";
                div.style.top = "10px";
                div.style.zIndex = 1300100;
                div.style.paddingLeft = "20px";
                div.style.paddingBottom = "20px";
                div.style.borderRadius = "5px";
                div.style.borderWidth = "10px";
                div.style.fontSize="small";
                div.style.minWidth = "10px;"
                div.style.minHeight = "20px;"
                div.style.backgroundColor = colour;
                document.body.insertBefore(div, document.body.childNodes[0]);
            }, 5000);
        }
    }

}
