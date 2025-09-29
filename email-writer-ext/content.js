console.log("Email Writer Extension - Content script loaded");

function getEmailContent(){
    const selectors = ['.h7','.a3s.ail', '.gmail_quote','[role="presentation"]' ,'gU-Up'];
    for(const selector of selectors){
        const content = document.querySelector(selector);
        if(content) 
            return content.innerText.trim();
        return '';
    }

}

function createAIButton(){
    const button = document.createElement('div');
    button.className = 'T-I-J-J5-Ji aoO v7 T-I-atl L3';
    button.style.marginRight = '8px';
    button.innerHTML = 'AI Reply';
    button.setAttribute('role','button');
    button.setAttribute('data-tooltip','Generate AI Reply');
    return button;

}

function findComposeToolbar(){
    const selectors = ['.aDh','.btc','[role="dialog"]' ,'gU-Up'];
    for(const selector of selectors){
        const toolbar = document.querySelector(selector);
        if(toolbar) 
            return toolbar;
        return null
    }

}

function injectButton() {
    const existingButton = document.querySelector('.ai-reply-btn');
    if (existingButton) existingButton.remove();

    const toolbar = findComposeToolbar();
    if (toolbar) {
        console.log("Toolbar found:", toolbar);
        console.log("Toolbar found, Creating AI Button");

        const button = createAIButton();
        button.classList.add('ai-reply-btn');

        button.addEventListener('click', async () => {
            try {
                button.innerHTML = 'Generating...';
                button.disabled = true;
                const emailContent = getEmailContent();
                const response = await fetch('http://localhost:8080/api/email/generate', {
                    method: 'POST',
                    headers: {
                        'Content-Type': 'application/json'
                    },
                    body: JSON.stringify({
  emailcontent: emailContent, // ✅ corrected key
  tone: "Professional",
})

                });

                if (!response.ok) {
                    throw new Error('API request failed');
                }

                const generatedReply = await response.text();
                const composeBox = document.querySelector('[role="textbox"][g_editable="true"]');
                if (composeBox) {
                    composeBox.focus();
                    document.execCommand('insertText', false, generatedReply);
                } else {
                    console.error("Compose box not found");
                }

            } catch (error) {
                console.error("Failed to generate AI reply:", error);
            } finally {
                button.innerHTML = 'AI Reply';
                button.disabled = false;
            }
        });

        toolbar.insertBefore(button, toolbar.firstChild);
    } else {
        console.log("Toolbar not found.");
    }
}



const observer = new MutationObserver((mutations) => {
    for(const mutation of mutations){
        const addedNodes =Array.from(mutation.addedNodes);
        const hasComposeElement = addedNodes.some(node =>
            node.nodeType === Node.ELEMENT_NODE && (node.matches('.aDh,.btc,[role="dialog"]') || node.querySelector('.aDh,.btc,[role="dialog"]')
        ));
        if(hasComposeElement){
            console.log("Compose window detected");
           setTimeout(injectButton,500);
        }
    }

});

observer.observe(document.body,{childList:true,subtree:true});