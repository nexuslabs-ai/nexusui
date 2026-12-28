#import <React/RCTBridgeModule.h>
#import <UIKit/UIKit.h>

/// Reads what a person can see, and what iOS gives a screen reader. See `test/view.ts`.
@interface ViewReader : NSObject <RCTBridgeModule>
@end

@implementation ViewReader

RCT_EXPORT_MODULE()

+ (BOOL)requiresMainQueueSetup
{
  return NO;
}

- (dispatch_queue_t)methodQueue
{
  return dispatch_get_main_queue();
}

RCT_EXPORT_METHOD(read : (NSString *)testID resolve : (RCTPromiseResolveBlock)resolve reject : (RCTPromiseRejectBlock)
                      reject)
{
  for (UIScene *scene in UIApplication.sharedApplication.connectedScenes) {
    if (![scene isKindOfClass:UIWindowScene.class]) continue;
    for (UIWindow *window in ((UIWindowScene *)scene).windows) {
      UIView *view = [self find:testID in:window];
      if (!view) continue;
      resolve([self describe:view]);
      return;
    }
  }
  resolve(nil);
}

- (UIView *)find:(NSString *)testID in:(UIView *)view
{
  if ([view.accessibilityIdentifier isEqualToString:testID]) return view;
  for (UIView *child in view.subviews) {
    UIView *found = [self find:testID in:child];
    if (found) return found;
  }
  return nil;
}

- (NSDictionary *)describe:(UIView *)view
{
  UIAccessibilityTraits traits = view.accessibilityTraits;
  return @{
    @"visible" : @([self isVisible:view]),
    @"reachable" : @([self isReachable:view]),
    @"name" : view.accessibilityLabel ?: @"",
    @"button" : @((BOOL)((traits & UIAccessibilityTraitButton) != 0)),
    @"disabled" : @((BOOL)((traits & UIAccessibilityTraitNotEnabled) != 0)),
    // React Native reports busy as the value.
    @"busy" : @([view.accessibilityValue isEqualToString:@"busy"]),
  };
}

- (BOOL)isVisible:(UIView *)view
{
  for (UIView *each = view; each; each = each.superview) {
    if (each.hidden || each.alpha == 0) return NO;
  }
  return YES;
}

/// VoiceOver never goes inside an element or a hidden view.
- (BOOL)isReachable:(UIView *)view
{
  if (!view.isAccessibilityElement) return NO;
  for (UIView *parent = view.superview; parent; parent = parent.superview) {
    if (parent.isAccessibilityElement || parent.accessibilityElementsHidden) return NO;
  }
  return YES;
}

@end
