/**
 * LinkedIn Job Application Auto-Responder
 * Automatically sends thank-you emails to LinkedIn job applicants
 * 
 * SETUP INSTRUCTIONS:
 * 1. Go to script.google.com
 * 2. Create new project and paste this code
 * 3. Update CONFIG section below with your details
 * 4. Run 'setup' function once (authorize when prompted)
 * 5. Done! It will check every 10 minutes automatically
 */

// ============================================
// CONFIGURATION - UPDATE THESE VALUES
// ============================================
const CONFIG = {
  // Your company/position details
  companyName: "Finances Inc",
  positionName: "Assistant", // Or leave blank to extract from email
  senderName: "Dylan Mccrae",
  
  // Email template
  emailSubject: "Thank you for your application",
  emailBody: `Hi {applicantName},

Thank you for applying to the {positionName} position at {companyName}.

We've received your application and our team is currently reviewing all submissions. We'll be in touch within 5-7 business days if your qualifications match what we're looking for.

We appreciate your interest in joining our team!

Best regards,
{senderName}`,
  
  // How often to check (in minutes) - minimum 1, recommended 5-10
  checkInterval: 10,
  
  // Gmail search criteria
  //searchQuery: 'from:jobs-listings@linkedin.com subject:"applied" is:unread'
  searchQuery: 'from:recreatingtheweb@gmail.com'
};

// ============================================
// MAIN FUNCTIONS
// ============================================

/**
 * ONE-TIME SETUP: Run this function once to set up automatic triggers
 */
// function setup() {
//   // Remove any existing triggers to avoid duplicates
//   const triggers = ScriptApp.getProjectTriggers();
//   triggers.forEach(trigger => ScriptApp.deleteTrigger(trigger));
  
//   // Create label for processed emails
//   createLabelIfNeeded('LinkedIn/Processed');
  
//   // Set up time-based trigger
//   ScriptApp.newTrigger('processNewApplications')
//     .timeBased()
//     .everyMinutes(CONFIG.checkInterval)
//     .create();
  
//   Logger.log('✅ Setup complete! Auto-responder will check every ' + CONFIG.checkInterval + ' minutes.');
//   Logger.log('📧 Search query: ' + CONFIG.searchQuery);
  
//   // Run once immediately to test
//   processNewApplications();
// }

/**
 * MAIN FUNCTION: Process new LinkedIn application emails
 * This runs automatically based on trigger
 */
function processNewApplications() {
  try {
    Logger.log('🔍 Checking for new applications...');
    
    // Search for unread LinkedIn application emails
    const threads = GmailApp.search(CONFIG.searchQuery);
    
    if (threads.length === 0) {
      Logger.log('✨ No new applications found.');
      return;
    }
    
    Logger.log(`📬 Found ${threads.length} new application(s)`);
    
    //const processedLabel = GmailApp.getUserLabelByName('LinkedIn/Processed');
    let successCount = 0;
    let errorCount = 0;
    
    // Process each thread
    threads.forEach(thread => {
      try {
        const message = thread.getMessages()[0];
        const applicantInfo = extractApplicantInfo(message);
        
        if (applicantInfo.email) {
          sendAutoResponse(applicantInfo);
          
          // Mark as processed
          thread.markRead();
          Logger.log('Marked as Read')
         // thread.addLabel(processedLabel);
          
          Logger.log(`✅ Sent response to: ${applicantInfo.email}`);
          successCount++;
        } else {
          Logger.log(`⚠️ Could not extract email from: ${message.getSubject()}`);
          errorCount++;
        }
        
      } catch (error) {
        Logger.log(`❌ Error processing thread: ${error.message}`);
        errorCount++;
      }
    });
    
    Logger.log(`\n📊 Summary: ${successCount} sent, ${errorCount} errors`);
    
  } catch (error) {
    Logger.log(`❌ Fatal error: ${error.message}`);
  }
}

/**
 * Extract applicant information from LinkedIn notification email
 */
function extractApplicantInfo(message) {
  const subject = message.getSubject();
  const body = message.getPlainBody();
  
  const info = {
    //name: 'there', // Default fallback
    email: null
    
  };
  
  // Extract applicant name from subject line
  // Format: "John Doe applied for Software Engineer at Company"
  // const nameMatch = subject.match(/^(.+?)\s+applied/i);
  // if (nameMatch) {
  //   info.name = nameMatch[1].trim();
  // }
  
  
  // Extract email - LinkedIn includes it in the notification
  // Look for email patterns
  const emailMatch = body.match(/([a-zA-Z0-9._+-]+@[a-zA-Z0-9._-]+\.[a-zA-Z0-9._-]+)/);
  if (emailMatch) {
    info.email = emailMatch[1];
  }
  
  // Try alternative format (sometimes LinkedIn uses different templates)
  if (!info.email) {
    const altEmailMatch = body.match(/Email[:\s]+([^\s\n]+@[^\s\n]+)/i);
    if (altEmailMatch) {
      info.email = altEmailMatch[1];
    }
  }
  
  return info;
}

/**
 * Send automated response email
 */
function sendAutoResponse(applicantInfo) {
  // Replace placeholders in email body
  let body = CONFIG.emailBody
    .replace(/{applicantName}/g, applicantInfo.name)
    .replace(/{positionName}/g, applicantInfo.position)
    .replace(/{companyName}/g, CONFIG.companyName)
    .replace(/{senderName}/g, CONFIG.senderName);
  
  // Send email
  GmailApp.sendEmail(
    applicantInfo.email,
    CONFIG.emailSubject,
    body
  );
}

/**
 * Helper: Create Gmail label if it doesn't exist
 */
// function createLabelIfNeeded(labelName) {
//   if (!GmailApp.getUserLabelByName(labelName)) {
//     GmailApp.createLabel(labelName);
//     Logger.log(`📝 Created label: ${labelName}`);
//   }
// }

// ============================================
// UTILITY FUNCTIONS (Optional)
// ============================================

/**
 * MANUAL TEST: Test the email extraction on latest LinkedIn email
 */
function testEmailExtraction() {
  const threads = GmailApp.search('from:tsimm0071@gmail.com', 0, 1);
  
  if (threads.length === 0) {
    Logger.log('❌ No LinkedIn application emails found');
    return;
  }
  
  const message = threads[0].getMessages()[0];
  // Logger.log('📧 Testing email:');
  // Logger.log('Subject: ' + message.getSubject());
  // Logger.log('\n--- Email Body ---');
  // Logger.log(message.getPlainBody());
  // Logger.log('--- End Body ---\n');
  
  const info = extractApplicantInfo(message);
  Logger.log('\n✨ Extracted Info:');
  Logger.log('Name: ' + info.name);
  Logger.log('Email: ' + info.email);
  Logger.log('Position: ' + info.position);
  sendAutoResponse(info)
}

  

  
  //const info = extractApplicantInfo(message);
 // Logger.log('\n✨ Extracted Info:');
 // Logger.log('Name: ' + info.name);
  //Logger.log('Email: ' + info.email);
 // Logger.l

/**
 * DISABLE: Remove all triggers (stops automation)
 */
function disableAutomation() {
  const triggers = ScriptApp.getProjectTriggers();
  triggers.forEach(trigger => ScriptApp.deleteTrigger(trigger));
  Logger.log('🛑 Automation disabled. All triggers removed.');
}

function testSearch() {
   try {
    Logger.log('🔍 Checking for  applications...');
    
    // Search for unread LinkedIn application emails
    const threads = GmailApp.search(CONFIG.searchQuery);
    
    if (threads.length === 0) {
      Logger.log('✨ No new applications found.');
      return;
    }
    
    Logger.log(`📬 Found ${threads.length}  application(s)`);
    
    const processedLabel = GmailApp.getUserLabelByName('LinkedIn/Processed');
    let successCount = 0;
    let errorCount = 0;
    

    
    Logger.log(`\n📊 Summary: ${successCount} sent, ${errorCount} errors`);
    
  } catch (error) {
    Logger.log(`❌ Fatal error: ${error.message}`);
  }
  }

/**
 * VIEW: Check current trigger status
 */
function checkTriggerStatus() {
  const triggers = ScriptApp.getProjectTriggers();
  
  if (triggers.length === 0) {
    Logger.log('⚠️ No triggers active. Run setup() to enable automation.');
    return;
  }
  
  Logger.log('✅ Active triggers:');
  triggers.forEach(trigger => {
    Logger.log(`- ${trigger.getHandlerFunction()} (${trigger.getEventType()})`);
  });
}
