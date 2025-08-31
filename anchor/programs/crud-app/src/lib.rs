#![allow(clippy::result_large_err)]

use anchor_lang::prelude::*;

declare_id!("8eyeJt6RenuLRnevquUrx47mgE3NMxGjZLMQgVzksw8f");

#[program]
pub mod crud {

    use super::*;

    pub fn create_journal_entry(context:Context<CreateEntry>,title:String,message:String)->Result<()>{
        let journal_entry=&mut context.accounts.journal_entry;
        journal_entry.owner=context.accounts.owner.key();
        journal_entry.title=title;
        journal_entry.message=message;
        Ok(())
    }

    pub fn update_entry(ctx:Context<UpdateEntry>,_title:String,message:String)->Result<()>{
        let journal_entry=&mut ctx.accounts.journal_entry;
        journal_entry.message=message;
        Ok(())
    }

    pub fn delete_entry(_ctx:Context<DeleteEntry>,_title:String)->Result<()>{
        Ok(())
    }

}

//create entry struct

#[derive(Accounts)]
#[instruction(title:String)]
pub struct CreateEntry<'info>{
    #[account(
        init,
        payer=owner,
        space=8+JournalEntryState::INIT_SPACE,
        seeds=[title.as_bytes(),owner.key().as_ref()],
        bump
    )]
    pub journal_entry:Account<'info,JournalEntryState>,
    
    #[account(mut)]
    pub owner:Signer<'info>,
    pub system_program:Program<'info,System>,
    
}


//update entry account

#[derive(Accounts)]
#[instruction(title:String)]
pub struct UpdateEntry<'info>{
    #[account(
        mut,
        seeds=[title.as_bytes(),owner.key().as_ref()],
        bump,
        realloc=8+JournalEntryState::INIT_SPACE,
        realloc::payer=owner,
        realloc::zero=true

    )]
    pub journal_entry:Account<'info,JournalEntryState>,

    #[account(mut)]
    pub owner:Signer<'info>,
    pub system_program:Program<'info,System>
}


// delete entry account

#[derive(Accounts)]
#[instruction(title:String)]
pub struct DeleteEntry<'info>{
    #[account(
     mut,
     seeds=[title.as_bytes(),owner.key().as_ref()],
     bump,
     close=owner,

    )]
    pub journal_entry:Account<'info,JournalEntryState>,

    #[account(mut)]
    pub owner:Signer<'info>,
    pub system_program:Program<'info,System>
}


#[account]
#[derive(InitSpace)]
pub struct JournalEntryState{
    owner:Pubkey,

    #[max_len(50)]
    title:String,

    #[max_len(500)]
    message:String
}