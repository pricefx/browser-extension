var storage = chrome.storage.local;

var div = document.createElement("div");
div.style.width = "400px";
//div.style.height = "100px";
//div.style.position= "absolute";
div.style.zIndex = 300100;
//div.style.left = "-315px";

var content = "<h2>Quicklogon</h2>";

  storage.get('css', function(items) {
  //console.log(items);
  
  // If there is CSS specified, inject it into the page.
  if (items.css) {

  var saved = JSON.parse(items.css)

   for(var i=0;i<saved.length;i++){
      var item = saved[i];

      if(window.location.href.indexOf(item.url) > -1) {      
         //console.log(item);
         content = content + "<a href=\"#\" onclick=\"isc_TextItem_2.setValue(\'"+item.username+"\'); isc_TextItem_3.setValue(\'"+item.partition+"\'); isc_PasswordItem_1.setValue(\'"+item.password+"\'); isc_ButtonItem_1.handleClick();\" >" + item.partition + " / " + item.username + "</p>";
      }
   }    

	div.innerHTML = content;

  } else {
    var optionsUrl = chrome.extension.getURL('options.html');
    content += 'Set a style in the <a target="_blank" href="' +
        optionsUrl + '">options page</a> first.';
  }

 });

div.innerHTML = content;

 setTimeout(function(){ 
   var logo = document.getElementById("isc_1A");
   logo.parentNode.removeChild(logo);
   document.getElementById("isc_J").appendChild(div);
 }, 1000);  


//document.body.appendChild(div);

