const cron = require('node-cron');
const Order = require('../Models/OrderModel');
const Notification = require('../Models/NotificationModel');
const User = require('../Models/UserModel');
const nodemailer = require('nodemailer');

class ProductionScheduler {
    constructor() {
        this.isRunning = false;
        this.setupEmailTransporter();
    }

    setupEmailTransporter() {
        this.emailTransporter = nodemailer.createTransport({
            service: 'gmail',
            auth: {
                user: process.env.EMAIL_USER || 'your-email@gmail.com',
                pass: process.env.EMAIL_PASS || 'your-app-password'
            }
        });
    }

    // Start the production scheduler
    start() {
        if (this.isRunning) {
            console.log('Production scheduler is already running');
            return;
        }

        console.log('Starting Production Scheduler...');

        // Check for orders that need production updates every hour
        cron.schedule('0 * * * *', () => {
            this.checkProductionUpdates();
        });

        // Send daily production reports at 9 AM
        cron.schedule('0 9 * * *', () => {
            this.sendDailyProductionReport();
        });

        // Check for overdue production updates every 6 hours
        cron.schedule('0 */6 * * *', () => {
            this.checkOverdueProductions();
        });

        this.isRunning = true;
        console.log('Production Scheduler started successfully');
    }

    // Stop the production scheduler
    stop() {
        if (!this.isRunning) {
            console.log('Production scheduler is not running');
            return;
        }

        cron.destroy();
        this.isRunning = false;
        console.log('Production scheduler stopped');
    }

    // Check for orders that need production updates
    async checkProductionUpdates() {
        try {
            console.log('Checking for production updates...');

            // Find orders in production that haven't been updated recently
            const orders = await Order.find({
                'productionInfo.status': 'in_production',
                'productionInfo.lastUpdate': {
                    $lt: new Date(Date.now() - 24 * 60 * 60 * 1000) // 24 hours ago
                }
            }).populate('user');

            for (const order of orders) {
                await this.processOrderUpdate(order);
            }

            console.log(`Processed ${orders.length} orders for production updates`);
        } catch (error) {
            console.error('Error checking production updates:', error);
        }
    }

    // Process individual order update
    async processOrderUpdate(order) {
        try {
            const currentProgress = order.productionInfo.progress;
            const currentStage = order.productionInfo.currentStage;

            // Simulate production progress (in real scenario, this would come from production system)
            const progressUpdate = this.simulateProgressUpdate(currentProgress, currentStage);

            if (progressUpdate.shouldUpdate) {
                // Update order
                order.productionInfo.progress = progressUpdate.progress;
                order.productionInfo.currentStage = progressUpdate.stage;
                order.productionInfo.lastUpdate = new Date();

                // Add milestone if significant progress
                if ([20, 60, 100].includes(progressUpdate.progress)) {
                    order.productionInfo.milestones.push({
                        stage: progressUpdate.stage,
                        progress: progressUpdate.progress,
                        completedAt: new Date(),
                        message: progressUpdate.message
                    });
                }

                await order.save();

                // Send notification if it's a milestone (20%, 60%, 100%)
                if ([20, 60, 100].includes(progressUpdate.progress)) {
                    await this.sendMilestoneNotification(order, progressUpdate);
                }
            }
        } catch (error) {
            console.error(`Error processing order ${order._id}:`, error);
        }
    }

    // Simulate production progress update (replace with real production system integration)
    simulateProgressUpdate(currentProgress, currentStage) {
        const stages = [
            { stage: 'design', progress: 0 },
            { stage: 'material_preparation', progress: 20 },
            { stage: 'crafting', progress: 40 },
            { stage: 'quality_check', progress: 60 },
            { stage: 'polishing', progress: 80 },
            { stage: 'packaging', progress: 100 }
        ];

        const currentStageIndex = stages.findIndex(s => s.stage === currentStage);
        
        // Randomly advance to next stage (in real scenario, this would be based on actual production data)
        if (Math.random() > 0.7 && currentStageIndex < stages.length - 1) {
            const nextStage = stages[currentStageIndex + 1];
            return {
                shouldUpdate: true,
                progress: nextStage.progress,
                stage: nextStage.stage,
                message: `Production advanced to ${nextStage.stage} stage`
            };
        }

        return { shouldUpdate: false };
    }

    // Send milestone notification
    async sendMilestoneNotification(order, progressUpdate) {
        try {
            let title, message;

            if (progressUpdate.progress === 20) {
                title = '🎨 Design Complete - Production Started!';
                message = `Dear ${order.user.firstName},

Great news! Your custom jewelry has reached 20% completion!

✅ Design phase completed
✅ Materials selected and prepared
🔄 Currently in: ${progressUpdate.stage} phase

Your piece is being crafted with the utmost care and attention to detail. We'll send you another update when we reach 60% completion.

Expected completion: ${order.productionInfo.estimatedCompletion ? order.productionInfo.estimatedCompletion.toDateString() : 'Within 2-3 weeks'}

Thank you for choosing us for your custom jewelry needs!`;
            } else if (progressUpdate.progress === 60) {
                title = '✨ 60% Complete - Almost There!';
                message = `Dear ${order.user.firstName},

Fantastic news! Your custom jewelry has reached 60% completion!

✅ Design phase completed
✅ Materials prepared
✅ Crafting phase completed
🔄 Currently in: ${progressUpdate.stage} phase

We're now in the final stages of production. Your jewelry is taking shape beautifully, and we can't wait for you to see the final result.

Next update: When we reach 80% completion
Expected completion: ${order.productionInfo.estimatedCompletion ? order.productionInfo.estimatedCompletion.toDateString() : 'Within 1-2 weeks'}

Thank you for your patience as we create something truly special for you!`;
            } else if (progressUpdate.progress === 100) {
                title = '🎉 Your Jewelry is Complete!';
                message = `Dear ${order.user.firstName},

Congratulations! Your custom jewelry is now complete and ready for shipping!

✅ Design phase completed
✅ Materials prepared
✅ Crafting phase completed
✅ Quality checks passed
✅ Final polishing completed
✅ Packaging completed

Your jewelry will be shipped within the next business day. You'll receive a tracking number once it's dispatched.

Thank you for choosing us for your custom jewelry needs!`;
            }

            // Create notification
            const notification = new Notification({
                user: order.user._id,
                order: order._id,
                type: 'production_update',
                title: title,
                message: message,
                productionStage: {
                    stage: progressUpdate.stage,
                    progress: progressUpdate.progress,
                    estimatedCompletionDate: order.productionInfo.estimatedCompletion
                }
            });

            await notification.save();

            // Send email notification
            await this.sendEmailNotification(order.user, notification);

            console.log(`Milestone notification sent for order ${order._id} at ${progressUpdate.progress}%`);
        } catch (error) {
            console.error(`Error sending milestone notification for order ${order._id}:`, error);
        }
    }

    // Send email notification
    async sendEmailNotification(user, notification) {
        try {
            const mailOptions = {
                from: process.env.EMAIL_USER || 'your-email@gmail.com',
                to: user.email,
                subject: `Jewelry Update: ${notification.title}`,
                html: this.generateEmailHTML(user, notification)
            };

            await this.emailTransporter.sendMail(mailOptions);
            console.log(`Email notification sent to ${user.email}`);
        } catch (error) {
            console.error('Error sending email notification:', error);
        }
    }

    // Generate email HTML
    generateEmailHTML(user, notification) {
        return `
            <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
                <div style="background: linear-gradient(135deg, #667eea 0%, #764ba2 100%); color: white; padding: 30px; text-align: center;">
                    <h1 style="margin: 0; font-size: 28px;">${notification.title}</h1>
                </div>
                <div style="padding: 30px; background: #f8f9fa;">
                    <h2 style="color: #333; margin-bottom: 20px;">Dear ${user.firstName},</h2>
                    <div style="background: white; padding: 20px; border-radius: 8px; margin-bottom: 20px;">
                        ${notification.message.replace(/\n/g, '<br>')}
                    </div>
                    ${notification.productionStage.progress ? `
                        <div style="background: white; padding: 20px; border-radius: 8px; margin-bottom: 20px;">
                            <h3 style="color: #333; margin-bottom: 15px;">Production Progress</h3>
                            <div style="background: #e9ecef; border-radius: 10px; overflow: hidden;">
                                <div style="background: linear-gradient(90deg, #28a745 ${notification.productionStage.progress}%, #e9ecef ${notification.productionStage.progress}%); height: 20px; display: flex; align-items: center; justify-content: center; color: white; font-weight: bold;">
                                    ${notification.productionStage.progress}%
                                </div>
                            </div>
                            <p style="margin-top: 10px; color: #666;">
                                Current Stage: ${notification.productionStage.stage}
                            </p>
                        </div>
                    ` : ''}
                    <div style="text-align: center; margin-top: 30px;">
                        <a href="${process.env.FRONTEND_URL || 'http://localhost:3000'}/orders/${notification.order}" 
                           style="background: #007bff; color: white; padding: 12px 24px; text-decoration: none; border-radius: 6px; font-weight: bold;">
                            View Order Details
                        </a>
                    </div>
                </div>
                <div style="background: #343a40; color: white; padding: 20px; text-align: center; font-size: 14px;">
                    <p>Thank you for choosing our jewelry services!</p>
                    <p>If you have any questions, please contact our customer service.</p>
                </div>
            </div>
        `;
    }

    // Send daily production report to admins
    async sendDailyProductionReport() {
        try {
            console.log('Generating daily production report...');

            const today = new Date();
            const yesterday = new Date(today.getTime() - 24 * 60 * 60 * 1000);

            // Get orders updated in the last 24 hours
            const recentUpdates = await Order.find({
                'productionInfo.lastUpdate': { $gte: yesterday },
                'productionInfo.status': 'in_production'
            }).populate('user');

            // Get milestone notifications sent today
            const milestoneNotifications = await Notification.find({
                type: 'production_update',
                createdAt: { $gte: yesterday },
                'productionStage.progress': { $in: [20, 60, 100] }
            }).populate('user order');

            // Generate report (you can customize this)
            const report = {
                date: today.toDateString(),
                totalOrdersUpdated: recentUpdates.length,
                milestoneNotificationsSent: milestoneNotifications.length,
                ordersByStage: this.groupOrdersByStage(recentUpdates)
            };

            console.log('Daily production report:', report);
        } catch (error) {
            console.error('Error generating daily production report:', error);
        }
    }

    // Check for overdue productions
    async checkOverdueProductions() {
        try {
            console.log('Checking for overdue productions...');

            const overdueOrders = await Order.find({
                'productionInfo.status': 'in_production',
                'productionInfo.estimatedCompletion': { $lt: new Date() }
            }).populate('user');

            for (const order of overdueOrders) {
                // Send overdue notification
                await this.sendOverdueNotification(order);
            }

            console.log(`Found ${overdueOrders.length} overdue orders`);
        } catch (error) {
            console.error('Error checking overdue productions:', error);
        }
    }

    // Send overdue notification
    async sendOverdueNotification(order) {
        try {
            const notification = new Notification({
                user: order.user._id,
                order: order._id,
                type: 'custom_message',
                title: '⏰ Production Update - Slight Delay',
                message: `Dear ${order.user.firstName},

We wanted to update you on your jewelry order. While we're working hard to complete your piece, we're experiencing a slight delay in production.

Current progress: ${order.productionInfo.progress}%
Current stage: ${order.productionInfo.currentStage}

We apologize for any inconvenience and appreciate your patience. We'll send you another update as soon as we have more information.

Thank you for your understanding.`,
                priority: 'high'
            });

            await notification.save();
            await this.sendEmailNotification(order.user, notification);

            console.log(`Overdue notification sent for order ${order._id}`);
        } catch (error) {
            console.error(`Error sending overdue notification for order ${order._id}:`, error);
        }
    }

    // Group orders by production stage
    groupOrdersByStage(orders) {
        return orders.reduce((groups, order) => {
            const stage = order.productionInfo.currentStage;
            groups[stage] = (groups[stage] || 0) + 1;
            return groups;
        }, {});
    }
}

// Create singleton instance
const productionScheduler = new ProductionScheduler();

module.exports = productionScheduler;
