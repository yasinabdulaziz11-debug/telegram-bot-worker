import telebot
from telebot import types
import os
import json

# ========== CONFIGURATION ========== #
BOT_TOKEN = "8328366075:AAH9_aVasOgBYVqdooyr8xPcz9rpF3RBE0Q"  # 🔑 Replace with your token
ADMIN_ID = 7506251712  # Replace with your Telegram ID
CURRENCY = "USD"
BOT_NAME = "ProBet IQ Bot"
OWNER_USERNAME = "@ProBetIQ_Owner"
AFFILIATE_LINK = "https://t.me/ProBetIQOfficial_bot?start=_tgr_lywc5Kg4N2M0"
FACEBOOK_LINK = "https://www.facebook.com/ProBetIQOfficialpage"
TWITTER_LINK = "https://x.com/ProBetIQTips"

bot = telebot.TeleBot(BOT_TOKEN)

# ========== STORAGE ========== #
TIPS_FILE = "tips.json"
if not os.path.exists(TIPS_FILE):
    with open(TIPS_FILE, "w") as f:
        json.dump({"free_tips": [], "premium_tips": [], "upcoming": []}, f, indent=4)

def load_tips():
    with open(TIPS_FILE, "r") as f:
        return json.load(f)

def save_tips(data):
    with open(TIPS_FILE, "w") as f:
        json.dump(data, f, indent=4)

# ========== KEYBOARDS ========== #
def main_menu():
    markup = types.InlineKeyboardMarkup(row_width=2)
    markup.add(
        types.InlineKeyboardButton("🔥 Today's Free Tips", callback_data="free_tips"),
        types.InlineKeyboardButton("💎 Premium Tips", callback_data="premium_tips"),
        types.InlineKeyboardButton("📅 Upcoming Tips", callback_data="upcoming_tips"),
        types.InlineKeyboardButton("💰 Earn Money", url=AFFILIATE_LINK),
        types.InlineKeyboardButton("📢 Follow Us", callback_data="follow_us"),
        types.InlineKeyboardButton("📞 Contact", callback_data="contact")
    )
    return markup

def follow_us_menu():
    markup = types.InlineKeyboardMarkup(row_width=1)
    markup.add(
        types.InlineKeyboardButton("📘 Facebook", url=FACEBOOK_LINK),
        types.InlineKeyboardButton("🐦 Twitter/X", url=TWITTER_LINK),
        types.InlineKeyboardButton("🔙 Back", callback_data="back_to_main")
    )
    return markup

def contact_menu():
    markup = types.InlineKeyboardMarkup(row_width=1)
    markup.add(
        types.InlineKeyboardButton("📩 Contact Owner", url=f"tg://resolve?domain={OWNER_USERNAME.lstrip('@')}"),
        types.InlineKeyboardButton("🔙 Back", callback_data="back_to_main")
    )
    return markup

def admin_menu():
    markup = types.InlineKeyboardMarkup(row_width=1)
    markup.add(
        types.InlineKeyboardButton("➕ Add Free Tip", callback_data="add_free_tip"),
        types.InlineKeyboardButton("➕ Add Premium Tip", callback_data="add_premium_tip"),
        types.InlineKeyboardButton("➕ Add Upcoming Tip", callback_data="add_upcoming_tip"),
        types.InlineKeyboardButton("🔙 Back", callback_data="back_to_main")
    )
    return markup

# ========== COMMANDS ========== #
@bot.message_handler(commands=['start'])
def send_welcome(message):
    text = f"""
🌟 *Welcome to {BOT_NAME}!* 🌟

Your ultimate source for premium betting tips, daily updates, and exclusive offers.

👉 Use the menu below to explore:
"""
    bot.send_message(message.chat.id, text, reply_markup=main_menu(), parse_mode="Markdown")

@bot.message_handler(commands=['admin'])
def admin_panel(message):
    if message.from_user.id == ADMIN_ID:
        bot.send_message(message.chat.id, "✅ Admin Panel Opened", reply_markup=admin_menu())
    else:
        bot.send_message(message.chat.id, "❌ You are not authorized.")

# ========== CALLBACK HANDLERS ========== #
@bot.callback_query_handler(func=lambda call: True)
def callback_handler(call):
    tips = load_tips()

    if call.data == "free_tips":
        if tips["free_tips"]:
            msg = "🔥 *Today's Free Tips*\n\n" + "\n".join(f"• {tip}" for tip in tips["free_tips"])
            bot.edit_message_text(msg, call.message.chat.id, call.message.message_id, reply_markup=main_menu(), parse_mode="Markdown")
        else:
            bot.edit_message_text("❌ No free tips available yet.", call.message.chat.id, call.message.message_id, reply_markup=main_menu())

    elif call.data == "premium_tips":
        msg = f"""
💎 *Premium Tips* 💎

Access exclusive tips for serious bettors.

👉 *Price*: {CURRENCY} 9.99/month
👉 *How to Buy*: Contact {OWNER_USERNAME}

Or use our affiliate link: {AFFILIATE_LINK}
"""
        bot.edit_message_text(msg, call.message.chat.id, call.message.message_id, reply_markup=main_menu(), parse_mode="Markdown")

    elif call.data == "upcoming_tips":
        if tips["upcoming"]:
            msg = "📅 *Upcoming Tips*\n\n" + "\n".join(f"• {tip}" for tip in tips["upcoming"])
            bot.edit_message_text(msg, call.message.chat.id, call.message.message_id, reply_markup=main_menu(), parse_mode="Markdown")
        else:
            bot.edit_message_text("❌ No upcoming tips scheduled.", call.message.chat.id, call.message.message_id, reply_markup=main_menu())

    elif call.data == "follow_us":
        bot.edit_message_text("📢 *Follow Us on Social Media*", call.message.chat.id, call.message.message_id, reply_markup=follow_us_menu())

    elif call.data == "contact":
        bot.edit_message_text("📞 *Contact Us*", call.message.chat.id, call.message.message_id, reply_markup=contact_menu())

    elif call.data == "back_to_main":
        bot.edit_message_text("🌟 *Welcome to ProBet IQ Bot!* 🌟\n\nYour ultimate source for premium betting tips, daily updates, and exclusive offers.", call.message.chat.id, call.message.message_id, reply_markup=main_menu(), parse_mode="Markdown")

    elif call.data == "add_free_tip":
        bot.send_message(call.message.chat.id, "📝 Send the free tip you want to add:")
        bot.register_next_step_handler(call.message, add_free_tip_handler)

    elif call.data == "add_premium_tip":
        bot.send_message(call.message.chat.id, "📝 Send the premium tip you want to add:")
        bot.register_next_step_handler(call.message, add_premium_tip_handler)

    elif call.data == "add_upcoming_tip":
        bot.send_message(call.message.chat.id, "📝 Send the upcoming tip you want to add:")
        bot.register_next_step_handler(call.message, add_upcoming_tip_handler)

# ========== ADMIN HANDLERS ========== #
def add_free_tip_handler(message):
    tips = load_tips()
    if message.text:
        tips["free_tips"].append(message.text)
        save_tips(tips)
        bot.send_message(message.chat.id, "✅ Free tip added successfully!", reply_markup=admin_menu())

def add_premium_tip_handler(message):
    tips = load_tips()
    if message.text:
        tips["premium_tips"].append(message.text)
        save_tips(tips)
        bot.send_message(message.chat.id, "✅ Premium tip added successfully!", reply_markup=admin_menu())

def add_upcoming_tip_handler(message):
    tips = load_tips()
    if message.text:
        tips["upcoming"].append(message.text)
        save_tips(tips)
        bot.send_message(message.chat.id, "✅ Upcoming tip added successfully!", reply_markup=admin_menu())

# ========== ERROR HANDLING ========== #
@bot.message_handler(func=lambda message: True)
def echo_all(message):
    bot.reply_to(message, "⚠️ I don’t understand that command. Use /start to see the menu.")

# ========== START BOT ========== #
if __name__ == "__main__":
    print("✅ Bot is running...")
    bot.polling(non_stop=True)
